import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'superadmin' | 'admin' | 'editor';
  status: 'active' | 'suspended' | 'locked';
  failedLoginAttempts: number;
  lockUntil?: Date | null;
  lastLoginAt?: Date;
  lastLoginIp?: string;
  passwordChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  comparePassword(candidatePassword: string): Promise<boolean>;
  isLocked(): boolean;
  handleFailedLogin(): Promise<void>;
  handleSuccessfulLogin(ip?: string): Promise<void>;
}

export interface IUserModel extends Model<IUser> {
  hashPassword(password: string): Promise<string>;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-zA-Z0-9_-]+$/, 'Username can only contain alphanumeric, underscore, or hyphens'],
      index: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false, // Security: never returned by default queries
    },
    name: {
      type: String,
      required: true,
      default: 'Administrator',
      trim: true,
    },
    role: {
      type: String,
      enum: ['superadmin', 'admin', 'editor'],
      default: 'admin',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'locked'],
      default: 'active',
      index: true,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
    },
    lastLoginIp: {
      type: String,
    },
    passwordChangedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Helper static to hash password with cost factor 12
UserSchema.statics.hashPassword = async function (password: string): Promise<string> {
  return bcrypt.hash(password, 12);
};

// Compare candidate password in constant time
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Check if account is locked
UserSchema.methods.isLocked = function (): boolean {
  return !!(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

// Handle failed login attempt and trigger 15-minute lockout upon 5 attempts
UserSchema.methods.handleFailedLogin = async function (): Promise<void> {
  const attempts = (this.failedLoginAttempts || 0) + 1;
  const updates: any = { $set: { failedLoginAttempts: attempts } };

  if (attempts >= 5) {
    updates.$set.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 mins lockout
    updates.$set.status = 'locked';
  }

  await this.updateOne(updates);
};

// Reset failure counter on successful login
UserSchema.methods.handleSuccessfulLogin = async function (ip?: string): Promise<void> {
  await this.updateOne({
    $set: {
      failedLoginAttempts: 0,
      lockUntil: null,
      status: 'active',
      lastLoginAt: new Date(),
      lastLoginIp: ip || 'unknown',
    },
  });
};

export default (mongoose.models.User as IUserModel) ||
  mongoose.model<IUser, IUserModel>('User', UserSchema);
