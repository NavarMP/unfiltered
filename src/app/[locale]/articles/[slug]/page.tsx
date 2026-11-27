"use client";

import { use, useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Link } from "@/i18n/routing";
import { ArrowLeft, Clock, Tag, Calendar, Share2, Check, User } from "lucide-react";
import { Article } from "@/types";

const FALLBACK_ARTICLES: Record<string, Partial<Article>> = {
  "faith-tech": {
    title: "The Intersection of Faith and Modern Technology",
    category: "religion",
    readingTime: 4,
    createdAt: "October 24, 2025",
    author: "Muhammed Navar",
    content: `In an age dominated by artificial intelligence, algorithmic feeds, and instant gratification, the human heart faces an unprecedented challenge: preserving tranquility and spiritual clarity.

## The Illusion of Constant Velocity

Modern software is designed to capture attention. Notifications, infinite scrolls, and predictive feeds engineer urgency where none is required. Yet spiritual life requires the exact opposite: deliberate deceleration, silence, and presence.

> "He who has not experienced the stillness of dawn in contemplation will find no refuge in the noise of algorithms."

When we construct tools without moral and spiritual anchors, convenience transforms into captivity. The ethical imperative of the modern engineer is not merely building what is possible, but cultivating what is wholesome.

## Faith as an Ethical Compass

Faith is not an archaic relic to be insulated from modernity; it is a profound living framework that illuminates our relationship with creation, time, and responsibility.

1. **Intention over Speed**: Prioritizing purposeful craft over hurried features.
2. **Humility before Complexity**: Recognizing human cognitive limitations in the face of divine wisdom.
3. **Guardianship of Human Dignity**: Rejecting exploitative models of user manipulation.

As we architect the next generation of digital infrastructure, our ambition must be nothing less than creating experiences that elevate the human soul rather than fragmenting it.`,
  },
  "national-identity": {
    title: "Preserving National Identity in a Globalized World",
    category: "country",
    readingTime: 6,
    createdAt: "November 12, 2025",
    author: "Muhammed Navar",
    content: `Across history, civilizations thrive when they balance open exchange with an unwavering loyalty to their foundational roots.

## The Flattener of Culture

Globalized consumer culture tends toward homogenization. The same architectural silhouettes, uniform digital aesthetics, and standardized idioms risk erasing centuries of distinct regional wisdom.

> "A tree with severed roots falls in the mildest storm, no matter how tall its branches once reached."

Sovereignty is not simply military or economic; it is cultural and intellectual. The right to think in one's native concepts, to venerate sacred traditions, and to celebrate the sacrifices of ancestors is the true bedrock of national dignity.

## Building Modern Heritage

We honor our heritage not by encasing it in museums, but by deploying it as a dynamic source of creative energy. When modern technology serves historical identity, tradition gains vibrant new expressions that inspire generations to come.`,
  },
};

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const [copied, setCopied] = useState(false);
  const [article, setArticle] = useState<Partial<Article> | null>(null);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const res = await fetch(`/api/articles/${slug}`);
        if (res.ok) {
          const data = await res.json();
          if (data.article) {
            setArticle(data.article);
            return;
          }
        }
      } catch (err) {
        console.warn('Falling back to local article map');
      }
      setArticle(FALLBACK_ARTICLES[slug] || {
        title: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        category: 'life',
        readingTime: 5,
        author: 'Muhammed Navar',
        createdAt: 'Recently Published',
        content: `Reflections and notes on ${slug.replace(/-/g, ' ')}. Full text is undergoing editorial review.`,
      });
    }

    fetchArticle();
  }, [slug]);

  const copyUrl = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!article) return null;

  return (
    <div className="relative max-w-3xl mx-auto space-y-12 pb-24">
      {/* Scroll Reading Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Navigation & Actions */}
      <div className="flex items-center justify-between pt-4">
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 hover:bg-secondary border border-white/5 text-sm font-bold text-muted-foreground hover:text-foreground transition-all duration-300"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Articles</span>
        </Link>

        <button
          onClick={copyUrl}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 hover:bg-primary/10 border border-white/5 text-sm font-medium hover:text-primary transition-all duration-300"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
          <span>{copied ? "Link Copied!" : "Share Article"}</span>
        </button>
      </div>

      {/* Article Header */}
      <header className="space-y-6">
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-primary">
          <span className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
            <Tag className="w-3.5 h-3.5" />
            {article.category || 'General'}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="w-3.5 h-3.5" />
            {article.readingTime || 5} min read
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            {article.createdAt ? new Date(article.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '2026'}
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-tight">
          {article.title}
        </h1>

        <div className="flex items-center gap-3 pt-2 text-sm text-muted-foreground border-b border-white/10 pb-6">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            <User className="w-4 h-4" />
          </div>
          <span>Written by <strong className="text-foreground">{article.author || 'Muhammed Navar'}</strong></span>
        </div>
      </header>

      {/* Article Body */}
      <main className="prose prose-invert prose-lg max-w-none space-y-6 leading-relaxed font-sans text-foreground/90">
        {article.content?.split('\n\n').map((block, idx) => {
          if (block.startsWith('# ')) {
            return null; // Skip main title as it is in header
          }
          if (block.startsWith('## ')) {
            return (
              <h2 key={idx} className="text-2xl md:text-3xl font-display font-bold mt-12 mb-4 text-foreground">
                {block.replace('## ', '')}
              </h2>
            );
          }
          if (block.startsWith('> ')) {
            return (
              <blockquote key={idx} className="p-6 my-8 bg-secondary/30 rounded-2xl border-l-4 border-primary text-xl font-display italic text-foreground/90">
                {block.replace('> ', '')}
              </blockquote>
            );
          }
          if (block.startsWith('1. ') || block.startsWith('- ')) {
            return (
              <div key={idx} className="p-4 bg-secondary/15 rounded-2xl border border-white/5 my-4">
                <p className="whitespace-pre-line text-muted-foreground">{block}</p>
              </div>
            );
          }
          return (
            <p key={idx} className="text-lg md:text-xl text-muted-foreground/90 leading-relaxed font-normal">
              {block}
            </p>
          );
        })}
      </main>
    </div>
  );
}
