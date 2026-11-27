import mongoose, { Schema, Document, Model } from 'mongoose';
import { ContentStatus, ArticleCategory } from '@/types';

export interface IArticle extends Document {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  category: ArticleCategory;
  tags: string[];
  author: string;
  status: ContentStatus;
  published: boolean;
  publishedAt?: Date;
  archivedAt?: Date;
  deletedAt?: Date;
  isPinned: boolean;
  readingTime: number;
  views: number;
  originalSource?: {
    filename: string;
    fileType: string;
    uploadedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: [true, 'Please provide a title'], trim: true },
    slug: { type: String, required: [true, 'Please provide a slug'], unique: true, lowercase: true, trim: true },
    content: { type: String, required: [true, 'Please provide content'] },
    excerpt: { type: String, trim: true },
    coverImage: { type: String, trim: true },
    category: {
      type: String,
      enum: ['religion', 'country', 'politics', 'life', 'technology', 'research'],
      required: true,
      default: 'life',
    },
    tags: [{ type: String, trim: true }],
    author: { type: String, default: 'Muhammed Navar' },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived', 'bin'],
      default: 'draft',
      index: true,
    },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date },
    archivedAt: { type: Date },
    deletedAt: {
      type: Date,
      index: { expireAfterSeconds: 2592000, sparse: true }, // 30-day auto-purge TTL
    },
    isPinned: { type: Boolean, default: false },
    readingTime: { type: Number, default: 1 },
    views: { type: Number, default: 0 },
    originalSource: {
      filename: String,
      fileType: String,
      uploadedAt: { type: Date, default: Date.now },
    },
  },
  { timestamps: true }
);

// Pre-save middleware to keep `published` boolean synced with `status`
ArticleSchema.pre('save', function () {
  if (this.isModified('status')) {
    this.published = this.status === 'published';
    if (this.status === 'published' && !this.publishedAt) {
      this.publishedAt = new Date();
    } else if (this.status === 'archived' && !this.archivedAt) {
      this.archivedAt = new Date();
    } else if (this.status === 'bin' && !this.deletedAt) {
      this.deletedAt = new Date();
    } else if (this.status !== 'bin') {
      this.deletedAt = undefined;
    }
  } else if (this.isModified('published')) {
    this.status = this.published ? 'published' : 'draft';
  }
});

// Indexes for high performance
ArticleSchema.index({ status: 1, createdAt: -1 });
ArticleSchema.index({ category: 1, status: 1, createdAt: -1 });
ArticleSchema.index({ isPinned: -1, createdAt: -1 });
ArticleSchema.index(
  { title: 'text', excerpt: 'text', content: 'text', tags: 'text' },
  { weights: { title: 10, excerpt: 5, tags: 4, content: 1 } }
);

export default (mongoose.models.Article as Model<IArticle>) ||
  mongoose.model<IArticle>('Article', ArticleSchema, 'articles');
