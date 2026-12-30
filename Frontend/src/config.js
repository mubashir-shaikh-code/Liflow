// Backend address. On Vercel set VITE_API_URL (e.g. https://your-backend.up.railway.app).
// Locally it falls back to the backend on port 5000.
export const API_ROOT = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
