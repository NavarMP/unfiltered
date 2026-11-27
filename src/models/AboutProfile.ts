import mongoose, { Schema, Document, Model } from 'mongoose';
import { AboutProfile, SkillItem, MilestoneItem } from '@/types';

export interface IAboutProfile extends Document, Omit<AboutProfile, '_id'> {
  createdAt: Date;
  updatedAt: Date;
}

const SkillItemSchema = new Schema<SkillItem>(
  {
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['engineering', 'design', 'research', 'philosophy'],
      default: 'engineering',
    },
    level: { type: Number, default: 80, min: 0, max: 100 },
    iconName: { type: String },
  },
  { _id: false }
);

const MilestoneItemSchema = new Schema<MilestoneItem>(
  {
    year: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    highlight: { type: String },
  },
  { _id: false }
);

const AboutProfileSchema = new Schema<IAboutProfile>(
  {
    fullName: { type: String, default: 'Muhammed Navar', trim: true },
    headline: {
      type: String,
      default: 'Senior Full-Stack Developer & Creative Designer',
      trim: true,
    },
    bio: {
      type: String,
      default:
        'Architecting resilient digital platforms, contemplative software interfaces, and immersive WebGL geometries. Focused on principled engineering, spiritual clarity, and cultural sovereignty.',
    },
    email: { type: String, default: 'navarmp@gmail.com', trim: true },
    location: { type: String, default: 'Kerala, India' },
    socialLinks: {
      github: { type: String, default: 'https://github.com/navarmp' },
      twitter: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    skills: {
      type: [SkillItemSchema],
      default: [
        { name: 'Full-Stack Architecture (Next.js, Node, TS)', category: 'engineering', level: 95 },
        { name: 'Creative WebGL & 3D Shaders (Three.js, GLSL)', category: 'engineering', level: 88 },
        { name: 'Database & Distributed Systems', category: 'engineering', level: 90 },
        { name: 'Interface Design & Micro-Interactions', category: 'design', level: 92 },
        { name: 'Applied AI & Content Synthesis', category: 'research', level: 85 },
        { name: 'Ethical Philosophy & Classical Inquiry', category: 'philosophy', level: 90 },
      ],
    },
    milestones: {
      type: [MilestoneItemSchema],
      default: [
        {
          year: '2026',
          title: 'Unfiltered Content & Art Engine',
          description: 'Architected next-generation cultural archive and parametric WebGL poster studio.',
          highlight: 'Enterprise CMS & 3D Engine',
        },
        {
          year: '2025',
          title: 'Full-Stack & WebGL Innovation',
          description: 'Pioneered computational geometry applications and robust cloud micro-architectures.',
          highlight: 'Fluid Geometries',
        },
        {
          year: '2024',
          title: 'Cross-Domain Research & Engineering',
          description: 'Developed scalable web systems with high performance and accessibility.',
          highlight: 'Core Foundation',
        },
      ],
    },
  },
  { timestamps: true }
);

export default (mongoose.models.AboutProfile as Model<IAboutProfile>) ||
  mongoose.model<IAboutProfile>('AboutProfile', AboutProfileSchema, 'about_profiles');
