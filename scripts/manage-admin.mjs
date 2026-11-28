#!/usr/bin/env node

/**
 * Unfiltered Admin Management CLI
 * Usage:
 *   node scripts/manage-admin.mjs create <username> <email> <password> [name] [role]
 *   node scripts/manage-admin.mjs reset-password <username-or-email> <new-password>
 *   node scripts/manage-admin.mjs unlock <username-or-email>
 *   node scripts/manage-admin.mjs list
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('\x1b[31m%s\x1b[0m', 'ERROR: MONGODB_URI is not set in environment or .env.local');
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, default: 'Administrator' },
    role: { type: String, enum: ['superadmin', 'admin', 'editor'], default: 'admin' },
    status: { type: String, enum: ['active', 'suspended', 'locked'], default: 'active' },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date },
    lastLoginIp: { type: String },
    passwordChangedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '--help' || command === '-h' || command === 'help') {
    console.log(`
\x1b[36mUnfiltered Security Admin CLI\x1b[0m
==============================
Commands:
  npm run admin list
  npm run admin change-username <current-username-or-email> <new-username>
  npm run admin change-email <current-username-or-email> <new-email>
  npm run admin seed <username> <email> <password> [name]
  npm run admin create <username> <email> <password> [name] [role]
  npm run admin reset-password <username-or-email> <new-password>
  npm run admin unlock <username-or-email>
    `);
    process.exit(0);
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  } catch (err) {
    console.error('\x1b[31m%s\x1b[0m', `Failed to connect to MongoDB: ${err.message}`);
    process.exit(1);
  }

  try {
    switch (command) {
      case 'change-username': {
        const [, identifier, newUsername] = args;
        if (!identifier || !newUsername) {
          console.error('Usage: npm run admin change-username <current-username-or-email> <new-username>');
          process.exit(1);
        }
        const cleanNewUsername = newUsername.toLowerCase().trim();
        if (cleanNewUsername.length < 3) {
          console.error('New username must be at least 3 characters.');
          process.exit(1);
        }
        if (!/^[a-zA-Z0-9_-]+$/.test(cleanNewUsername)) {
          console.error('Username can only contain alphanumeric characters, underscores, or hyphens.');
          process.exit(1);
        }

        const user = await User.findOne({
          $or: [{ username: identifier.toLowerCase().trim() }, { email: identifier.toLowerCase().trim() }],
        });
        if (!user) {
          console.error(`User not found: ${identifier}`);
          process.exit(1);
        }

        const existingWithUsername = await User.findOne({ username: cleanNewUsername });
        if (existingWithUsername && existingWithUsername._id.toString() !== user._id.toString()) {
          console.error(`Username '@${cleanNewUsername}' is already taken.`);
          process.exit(1);
        }

        const oldUsername = user.username;
        user.username = cleanNewUsername;
        await user.save();
        console.log('\x1b[32m%s\x1b[0m', `✓ Username updated successfully: @${oldUsername} → @${user.username} (${user.email})`);
        break;
      }

      case 'change-email': {
        const [, identifier, newEmail] = args;
        if (!identifier || !newEmail) {
          console.error('Usage: npm run admin change-email <current-username-or-email> <new-email>');
          process.exit(1);
        }
        const cleanNewEmail = newEmail.toLowerCase().trim();
        if (!/^\S+@\S+\.\S+$/.test(cleanNewEmail)) {
          console.error('Please enter a valid email address.');
          process.exit(1);
        }

        const user = await User.findOne({
          $or: [{ username: identifier.toLowerCase().trim() }, { email: identifier.toLowerCase().trim() }],
        });
        if (!user) {
          console.error(`User not found: ${identifier}`);
          process.exit(1);
        }

        const existingWithEmail = await User.findOne({ email: cleanNewEmail });
        if (existingWithEmail && existingWithEmail._id.toString() !== user._id.toString()) {
          console.error(`Email '${cleanNewEmail}' is already assigned to another account.`);
          process.exit(1);
        }

        const oldEmail = user.email;
        user.email = cleanNewEmail;
        await user.save();
        console.log('\x1b[32m%s\x1b[0m', `✓ Email updated successfully: ${oldEmail} → ${user.email} (@${user.username})`);
        break;
      }

      case 'seed': {
        const username = process.env.ADMIN_USERNAME || args[1];
        const email = process.env.ADMIN_EMAIL || args[2];
        const password = process.env.ADMIN_PASSWORD || args[3];
        const name = process.env.ADMIN_NAME || args[4] || 'Administrator';
        const role = 'superadmin';

        if (!username || !email || !password) {
          console.error('\x1b[31m%s\x1b[0m', 'Error: Credentials required.');
          console.error('Usage: npm run admin seed <username> <email> <password> [name]');
          console.error('Or define ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD in .env.local');
          process.exit(1);
        }

        let existing = await User.findOne({
          $or: [{ username: username.toLowerCase().trim() }, { email: email.toLowerCase().trim() }],
        });

        const passwordHash = await bcrypt.hash(password, 12);

        if (existing) {
          existing.passwordHash = passwordHash;
          existing.status = 'active';
          existing.failedLoginAttempts = 0;
          existing.lockUntil = null;
          existing.passwordChangedAt = new Date();
          await existing.save();
          console.log('\x1b[32m%s\x1b[0m', `✓ Admin account synchronized: @${existing.username} (${existing.email}) [Role: ${existing.role}]`);
        } else {
          const user = await User.create({
            username: username.toLowerCase().trim(),
            email: email.toLowerCase().trim(),
            passwordHash,
            name,
            role,
            status: 'active',
          });
          console.log('\x1b[32m%s\x1b[0m', `✓ Superadmin seeded successfully: @${user.username} (${user.email}) [Role: ${user.role}]`);
        }
        break;
      }

      case 'create': {
        const [, username, email, password, name = 'Admin', role = 'admin'] = args;
        if (!username || !email || !password) {
          console.error('Usage: npm run admin create <username> <email> <password> [name] [role]');
          process.exit(1);
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({
          username: username.toLowerCase().trim(),
          email: email.toLowerCase().trim(),
          passwordHash,
          name,
          role,
          status: 'active',
        });
        console.log('\x1b[32m%s\x1b[0m', `✓ Admin created successfully: @${user.username} (${user.email}) [Role: ${user.role}]`);
        break;
      }

      case 'reset-password': {
        const [, identifier, newPassword] = args;
        if (!identifier || !newPassword) {
          console.error('Usage: npm run admin reset-password <username-or-email> <new-password>');
          process.exit(1);
        }
        const user = await User.findOne({
          $or: [{ username: identifier.toLowerCase().trim() }, { email: identifier.toLowerCase().trim() }],
        });
        if (!user) {
          console.error(`User not found: ${identifier}`);
          process.exit(1);
        }
        user.passwordHash = await bcrypt.hash(newPassword, 12);
        user.passwordChangedAt = new Date();
        user.failedLoginAttempts = 0;
        user.lockUntil = null;
        user.status = 'active';
        await user.save();
        console.log('\x1b[32m%s\x1b[0m', `✓ Password reset successfully for @${user.username}`);
        break;
      }

      case 'unlock': {
        const [, identifier] = args;
        if (!identifier) {
          console.error('Usage: npm run admin unlock <username-or-email>');
          process.exit(1);
        }
        const user = await User.findOne({
          $or: [{ username: identifier.toLowerCase().trim() }, { email: identifier.toLowerCase().trim() }],
        });
        if (!user) {
          console.error(`User not found: ${identifier}`);
          process.exit(1);
        }
        user.failedLoginAttempts = 0;
        user.lockUntil = null;
        user.status = 'active';
        await user.save();
        console.log('\x1b[32m%s\x1b[0m', `✓ Account unlocked for @${user.username}`);
        break;
      }

      case 'list': {
        const users = await User.find({}, 'name username email role status failedLoginAttempts lastLoginAt');
        console.log(`\nFound ${users.length} registered administrators:\n`);
        console.table(
          users.map((u) => ({
            Username: u.username,
            Name: u.name,
            Email: u.email,
            Role: u.role,
            Status: u.status,
            Failures: u.failedLoginAttempts,
            LastLogin: u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never',
          }))
        );
        break;
      }

      default:
        console.log(`
Unfiltered Security Admin CLI
==============================
Commands:
  npm run admin list
  npm run admin change-username <current-username-or-email> <new-username>
  npm run admin change-email <current-username-or-email> <new-email>
  npm run admin seed <username> <email> <password> [name]
  npm run admin create <username> <email> <password> [name] [role]
  npm run admin reset-password <username-or-email> <new-password>
  npm run admin unlock <username-or-email>
        `);
    }
  } catch (err) {
    console.error('Execution error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

main();
