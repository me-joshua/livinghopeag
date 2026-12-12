// Base URL of the backend API.
//   Local dev:   VITE_API_URL in frontend/.env.local (falls back to http://localhost:8001)
//   Production:  set VITE_API_URL (or the older REACT_APP_API_URL) in the Vercel project settings.
const fromEnv = import.meta.env.VITE_API_URL || process.env.REACT_APP_API_URL;

export const API_BASE_URL = (fromEnv || (import.meta.env.DEV ? 'http://localhost:8001' : '')).replace(/\/+$/, '');

if (!API_BASE_URL && !import.meta.env.DEV) {
  console.error('VITE_API_URL is not set: the site cannot reach its API.');
}
