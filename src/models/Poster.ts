import mongoose, { Schema, Document, Model } from 'mongoose';
import { ContentStatus, PosterCategory, PosterTheme, PosterInteractiveConfig } from '@/types';

export interface IPoster extends Document {
  title: string;
  slug: string;
  description?: string;
  content?: string;
  category: PosterCategory;
  tags: string[];
  theme?: PosterTheme;
  assets?: string[];
  interactiveConfig?: PosterInteractiveConfig;
  status: ContentStatus;
  published: boolean;
  publishedAt?: Date;
  archivedAt?: Date;
  deletedAt?: Date;
  isPinned: boolean;
  views: number;
  downloads: number;
  createdAt: Date;
  updatedAt: Date;
}

const PosterSchema = new Schema<IPoster>(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Please provide a slug'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    content: {
      type: String,
    },
    category: {
      type: String,
      enum: ['celebration', 'national', 'art-tech', 'culture', 'minimal'],
      default: 'celebration',
      index: true,
    },
    tags: [{ type: String, trim: true }],
    theme: {
      bgGradient: { type: String, default: 'from-emerald-500/20 to-teal-500/20' },
      accentColor: { type: String, default: '#10b981' },
      fontStyle: { type: String, default: 'display' },
      cardGlow: { type: String, default: 'rgba(16, 185, 129, 0.3)' },
    },
    assets: [
      {
        type: String, // Cloudinary URLs
      },
    ],
    interactiveConfig: {
      particlesCount: { type: Number, default: 25 },
      tiltStrength: { type: Number, default: 40 },
      audioUrl: { type: String },
      enable3D: { type: Boolean, default: true },
      shaderPreset: { type: String, default: 'particles' },
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived', 'bin'],
      default: 'published',
      index: true,
    },
    published: {
      type: Boolean,
      default: true,
    },
    publishedAt: { type: Date },
    archivedAt: { type: Date },
    deletedAt: {
      type: Date,
      index: { expireAfterSeconds: 2592000, sparse: true }, // 30-day auto-purge TTL
    },
    isPinned: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Pre-save middleware to synchronize status and published
PosterSchema.pre('save', function () {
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

PosterSchema.index({ status: 1, createdAt: -1 });
PosterSchema.index({ category: 1, status: 1 });
PosterSchema.index({ isPinned: -1, createdAt: -1 });
PosterSchema.index(
  { title: 'text', description: 'text', tags: 'text' },
  { weights: { title: 10, description: 5, tags: 3 } }
);

export default (mongoose.models.Poster as Model<IPoster>) ||
  mongoose.model<IPoster>('Poster', PosterSchema);
