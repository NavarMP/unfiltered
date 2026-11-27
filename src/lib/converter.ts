import matter from 'gray-matter';
import mammoth from 'mammoth';
import cloudinary from '@/lib/cloudinary';
import { ArticleCategory, ConversionResult } from '@/types';

// Helper to sanitize title to URL slug
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '') || `item-${Date.now()}`;
}

// Helper to infer category based on textual analysis
export function detectCategory(text: string): ArticleCategory {
  const lower = text.toLowerCase();
  if (/\b(faith|god|allah|islam|spiritual|religion|prophet|prayer|divine|quran)\b/i.test(lower)) {
    return 'religion';
  }
  if (/\b(nation|country|homeland|heritage|culture|patriot|flag|soil)\b/i.test(lower)) {
    return 'country';
  }
  if (/\b(politics|government|policy|democracy|power|diplomacy|state|leader)\b/i.test(lower)) {
    return 'politics';
  }
  if (/\b(code|tech|software|developer|ai|neural|algorithm|web|frontend|backend)\b/i.test(lower)) {
    return 'technology';
  }
  if (/\b(research|study|experiment|inquiry|science|analysis|discovery)\b/i.test(lower)) {
    return 'research';
  }
  return 'life';
}

// Calculate estimated reading time (approx 200 words per minute)
export function calculateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

// Upload buffer directly to Cloudinary (returns secure url if configured)
export async function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string = 'unfiltered/uploads'
): Promise<string | undefined> {
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
    return undefined;
  }

  return new Promise((resolve) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error || !result) {
          console.warn('Cloudinary upload warning:', error?.message);
          resolve(undefined);
        } else {
          resolve(result.secure_url);
        }
      }
    );
    uploadStream.end(buffer);
  });
}

/**
 * Universal Document Converter
 * Handles: .md, .markdown, .docx, .pdf, .txt, and image formats (.png, .jpg, .webp, .svg)
 */
export async function convertUploadedFile(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string,
  preferredType?: 'article' | 'poster'
): Promise<ConversionResult> {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';
  const baseName = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');

  // 1. Image Files -> Auto-convert to Poster
  if (
    ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(extension) ||
    mimeType.startsWith('image/')
  ) {
    const uploadedUrl = await uploadBufferToCloudinary(fileBuffer, 'unfiltered/posters');
    const title = baseName.charAt(0).toUpperCase() + baseName.slice(1);
    const slug = slugify(title);

    return {
      targetType: 'poster',
      extracted: {
        title,
        slug,
        content: `Immersive visual poster created from ${fileName}`,
        excerpt: `Visual design piece uploaded for ${title}`,
        category: 'life',
        tags: ['poster', 'art', 'visual'],
        readingTime: 1,
        coverImage: uploadedUrl || '',
      },
      originalFile: {
        name: fileName,
        size: fileBuffer.length,
        type: mimeType,
      },
    };
  }

  // 2. Markdown (.md, .markdown)
  if (extension === 'md' || extension === 'markdown' || mimeType.includes('markdown')) {
    const fileContent = fileBuffer.toString('utf-8');
    const parsed = matter(fileContent);

    let title = parsed.data.title;
    let content = parsed.content;

    // If title not in frontmatter, find first `# Title`
    if (!title) {
      const h1Match = content.match(/^#\s+(.+)$/m);
      if (h1Match) {
        title = h1Match[1].trim();
        content = content.replace(/^#\s+.+$/m, '').trim();
      } else {
        title = baseName.charAt(0).toUpperCase() + baseName.slice(1);
      }
    }

    const excerpt =
      parsed.data.excerpt ||
      content
        .replace(/[#*`~\[\]]/g, '')
        .split('\n')
        .find((line) => line.trim().length > 30)
        ?.slice(0, 180) ||
      `${title} - An exploration.`;

    const category = parsed.data.category || detectCategory(content);
    const tags = Array.isArray(parsed.data.tags)
      ? parsed.data.tags
      : [category, 'article'];

    return {
      targetType: preferredType || 'article',
      extracted: {
        title,
        slug: parsed.data.slug || slugify(title),
        content,
        excerpt,
        category,
        tags,
        readingTime: calculateReadingTime(content),
        coverImage: parsed.data.coverImage,
      },
      originalFile: {
        name: fileName,
        size: fileBuffer.length,
        type: mimeType,
      },
    };
  }

  // 3. Word Document (.docx)
  if (extension === 'docx' || mimeType.includes('wordprocessingml')) {
    const { value: rawHtml } = await mammoth.convertToHtml({ buffer: fileBuffer });
    
    // Clean and convert simple html tags to markdown
    let content = rawHtml
      .replace(/<h1>(.*?)<\/h1>/gi, '# $1\n\n')
      .replace(/<h2>(.*?)<\/h2>/gi, '## $1\n\n')
      .replace(/<h3>(.*?)<\/h3>/gi, '### $1\n\n')
      .replace(/<p>(.*?)<\/p>/gi, '$1\n\n')
      .replace(/<strong>(.*?)<\/strong>/gi, '**$1**')
      .replace(/<em>(.*?)<\/em>/gi, '*$1*')
      .replace(/<blockquote>(.*?)<\/blockquote>/gi, '> $1\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .trim();

    // Extract title from first heading or filename
    const firstHeading = rawHtml.match(/<h[12]>(.*?)<\/h[12]>/i);
    const title = firstHeading ? firstHeading[1].trim() : baseName;
    const cleanText = content.replace(/[#*`~]/g, '');
    const excerpt = cleanText.slice(0, 180) + '...';
    const category = detectCategory(content);

    return {
      targetType: 'article',
      extracted: {
        title,
        slug: slugify(title),
        content,
        excerpt,
        category,
        tags: [category, 'document'],
        readingTime: calculateReadingTime(cleanText),
      },
      originalFile: {
        name: fileName,
        size: fileBuffer.length,
        type: mimeType,
      },
    };
  }

  // 4. PDF Document (.pdf)
  if (extension === 'pdf' || mimeType.includes('pdf')) {
    let fullText = '';
    let pdfTitle = baseName;

    try {
      // Dynamic import / require of pdf-parse v2
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const pdfModule = require('pdf-parse');
      const PDFParse = pdfModule.PDFParse || pdfModule;
      if (typeof PDFParse === 'function') {
        const parser = new PDFParse({ data: fileBuffer });
        if (typeof parser.load === 'function') {
          await parser.load();
          const textRes = await parser.getText();
          fullText = typeof textRes === 'string' ? textRes : (textRes?.text || '');
          try {
            const info = await parser.getInfo();
            if (info?.title && typeof info.title === 'string' && info.title.trim().length > 2) {
              pdfTitle = info.title.trim();
            }
          } catch {
            // ignore info error
          }
          await parser.destroy();
        }
      }
    } catch (pdfErr) {
      console.warn('PDF parsing fallback applied:', pdfErr);
      fullText = `Extracted content from PDF: ${fileName}`;
    }

    if (!fullText) {
      fullText = `PDF document imported from ${fileName}. Content ready for review.`;
    }

    const lines = fullText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length > 0 && pdfTitle === baseName) {
      const candidate = lines[0];
      if (candidate.length < 80) {
        pdfTitle = candidate;
      }
    }

    const content = lines.join('\n\n');
    const excerpt = lines.slice(1, 4).join(' ').slice(0, 180) + '...';
    const category = detectCategory(content);

    return {
      targetType: 'article',
      extracted: {
        title: pdfTitle,
        slug: slugify(pdfTitle),
        content,
        excerpt,
        category,
        tags: [category, 'research', 'pdf'],
        readingTime: calculateReadingTime(fullText),
      },
      originalFile: {
        name: fileName,
        size: fileBuffer.length,
        type: mimeType,
      },
    };
  }

  // 5. Plain Text (.txt) or fallback
  const rawText = fileBuffer.toString('utf-8');
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const title = lines.length > 0 && lines[0].length < 100 ? lines[0] : baseName;
  const content = lines.join('\n\n');
  const excerpt = lines.slice(1, 3).join(' ').slice(0, 180) || `${title} notes.`;
  const category = detectCategory(content);

  return {
    targetType: 'article',
    extracted: {
      title,
      slug: slugify(title),
      content,
      excerpt,
      category,
      tags: [category, 'notes'],
      readingTime: calculateReadingTime(content),
    },
    originalFile: {
      name: fileName,
      size: fileBuffer.length,
      type: mimeType || 'text/plain',
    },
  };
}
