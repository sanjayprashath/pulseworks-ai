require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'System Admin').trim();

  if (!email || !password || password.length < 6) {
    console.error('Please set ADMIN_EMAIL and ADMIN_PASSWORD (min 6 chars) in server/.env');
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    if (!existing.name) existing.name = name;
    await existing.save();
    console.log(`Updated existing user ${email} to admin role.`);
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({
      name,
      email,
      passwordHash,
      role: 'admin',
    });
    console.log(`Created admin user ${email}.`);
  }

  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err);
  process.exit(1);
});
