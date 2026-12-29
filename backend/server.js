require('dotenv').config();
const express = require('express');
const cors = require('cors');
const adminRoutes = require('./routes/admin');
const publicRoutes = require('./routes/public');
const telegramRoutes = require('./routes/telegram');
const youtubeRoutes = require('./routes/youtube');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
// Behind Vercel / a reverse proxy: trust the first hop so req.ip is the real visitor (rate limiting).
app.set('trust proxy', 1);

// ---------------------------------------------------------------------------
// Configuration checks (warn loudly instead of failing in a confusing way later)
// ---------------------------------------------------------------------------
const missing = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'JWT_SECRET_KEY'].filter((key) => !process.env[key]);
if (missing.length) console.error(`⚠️  Missing required environment variables: ${missing.join(', ')}`);

const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : isProduction ? [] : ['http://localhost:3000', 'http://localhost:5173'];

if (isProduction && corsOrigins.length === 0) {
  console.error('⚠️  CORS_ORIGINS is not set: the website will not be able to call this API.');
}

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Resource-Policy': 'cross-origin'
  });
  next();
});

app.use(express.json({ limit: '100kb' }));

app.use(cors({
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Age'] // lets the website see how old a kept answer is
}));

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'healthy', timestamp: new Date().toISOString() } });
});

app.use('/api/admin', adminRoutes);
app.use('/api/telegram', telegramRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api', publicRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: 'Invalid JSON body' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, error: 'Request is too large' });
  }
  console.error('Server error:', err);
  return res.status(500).json({ success: false, error: 'Internal server error' });
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
const PORT = process.env.SERVER_PORT || 8001;
const HOST = process.env.SERVER_HOST || '0.0.0.0';

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`\n🚀 Server running on http://${HOST}:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 CORS enabled for: ${corsOrigins.join(', ') || '(none)'}\n`);
  });
}

module.exports = app;
