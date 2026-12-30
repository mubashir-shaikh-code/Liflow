// All secret / deployment settings are read from environment variables.
// Locally they come from the .env file; on the live server you set them in the host's dashboard.
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

// On the live server these must be set, otherwise the backend refuses to start.
const required = ['JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'FRONTEND_URL'];
if (isProduction) {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
}

module.exports = {
  isProduction,
  PORT: Number(process.env.PORT) || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'local-dev-secret',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@liflow.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin123',
  // Comma-separated list of sites allowed to call the API
  FRONTEND_URLS: (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim().replace(/\/$/, ''))
    .filter(Boolean),
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS,
  BREVO_API_KEY: process.env.BREVO_API_KEY,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
};
