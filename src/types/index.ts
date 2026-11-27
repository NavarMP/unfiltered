export type ContentStatus = 'draft' | 'published' | 'archived' | 'bin';

export type ArticleCategory = 'religion' | 'country' | 'politics' | 'life' | 'technology' | 'research';

export type PosterCategory = 'celebration' | 'national' | 'art-tech' | 'culture' | 'minimal';

export interface Article {
  _id?: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  category: ArticleCategory;
  tags?: string[];
  author?: string;
  status?: ContentStatus;
  published: boolean;
  publishedAt?: string | Date;
  archivedAt?: string | Date;
  deletedAt?: string | Date;
  isPinned?: boolean;
  readingTime?: number;
  views?: number;
  originalSource?: {
    filename: string;
    fileType: string;
    uploadedAt: string | Date;
  };
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface PosterTheme {
  bgGradient?: string;
  accentColor?: string;
  fontStyle?: string;
  cardGlow?: string;
}

export interface PosterInteractiveConfig {
  particlesCount?: number;
  tiltStrength?: number;
  audioUrl?: string;
  enable3D?: boolean;
  shaderPreset?: 'particles' | 'fluid' | 'geometry' | 'hologram';
}

export interface Poster {
  _id?: string;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  category?: PosterCategory;
  tags?: string[];
  theme?: PosterTheme;
  assets?: string[];
  interactiveConfig?: PosterInteractiveConfig;
  status?: ContentStatus;
  published?: boolean;
  publishedAt?: string | Date;
  archivedAt?: string | Date;
  deletedAt?: string | Date;
  isPinned?: boolean;
  views?: number;
  downloads?: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface ConversionResult {
  targetType: 'article' | 'poster';
  extracted: {
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    category: ArticleCategory;
    tags: string[];
    readingTime: number;
    coverImage?: string;
  };
  originalFile: {
    name: string;
    size: number;
    type: string;
  };
}

export interface AdminStats {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  archivedArticles: number;
  binArticles: number;
  totalPosters: number;
  publishedPosters: number;
  draftPosters: number;
  archivedPosters: number;
  binPosters: number;
  totalWords: number;
  dbStatus: 'connected' | 'disconnected' | 'mock';
}

export interface SkillItem {
  name: string;
  category: 'engineering' | 'design' | 'research' | 'philosophy';
  level: number; // 0 - 100
  iconName?: string;
}

export interface MilestoneItem {
  year: string;
  title: string;
  description: string;
  highlight?: string;
}

export interface AboutProfile {
  _id?: string;
  fullName: string;
  headline: string;
  bio: string;
  email: string;
  location?: string;
  socialLinks?: {
    github?: string;
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  skills: SkillItem[];
  milestones: MilestoneItem[];
  updatedAt?: string | Date;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface StatusCounts {
  all: number;
  published: number;
  draft: number;
  archived: number;
  bin: number;
}

export type BulkActionType =
  | 'publish'
  | 'unpublish'
  | 'archive'
  | 'unarchive'
  | 'bin'
  | 'restore'
  | 'deletePermanent'
  | 'setCategory'
  | 'pin'
  | 'unpin';

export interface BulkActionRequest {
  action: BulkActionType;
  ids: string[];
  payload?: {
    category?: string;
    tags?: string[];
  };
}

export interface BulkActionResponse {
  success: boolean;
  modifiedCount: number;
  message: string;
}
