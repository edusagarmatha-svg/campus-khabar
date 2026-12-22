const path = require('node:path');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const db = require('./db/knex');
const { isHttpError } = require('./utils/errors');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const postRoutes = require('./routes/postRoutes');
const programRoutes = require('./routes/programRoutes');
const postRevisionRoutes = require('./routes/postRevisionRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const seoRoutes = require('./routes/seoRoutes');
const pageRoutes = require('./routes/pageRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

const app = express();

// Respect X-Forwarded-* headers per configuration (needed behind a proxy).
app.set('trust proxy', env.trustProxy);

// Do not advertise the framework in responses.
app.disable('x-powered-by');

// Security headers. The default Content-Security-Policy is tightened and made
// explicit because this process now serves the single-page app as well as the
// API: scripts and styles come only from this origin, media and images may
// also be object URLs the editor creates for local previews, and nothing may
// frame the site. React sets element styles as inline style attributes, which
// CSP only permits with 'unsafe-inline' in style-src.
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'", 'https://accounts.google.com'],
        'style-src': [
          "'self'",
          "'unsafe-inline'",
          'https://accounts.google.com',
          'https://fonts.googleapis.com',
        ],
        'img-src': ["'self'", 'data:', 'blob:', 'https://*.googleusercontent.com'],
        'frame-src': ['https://accounts.google.com'],
        'media-src': ["'self'", 'blob:'],
        'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
        'connect-src': ["'self'", 'https://accounts.google.com'],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'none'"],
        ...(env.isProduction ? { 'upgrade-insecure-requests': [] } : {}),
      },
    },
    // Media is served from this origin to this origin; the default
    // same-origin policy is correct and needs no relaxation.
    crossOriginResourcePolicy: { policy: 'same-origin' },
  }),
);

// Only the configured frontend origins may call the API from a browser, with
// credentials so the HttpOnly refresh-token cookie is sent.
app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

app.get('/api/health', async (req, res) => {
  try {
    await db.raw('SELECT 1');

    res.status(200).json({
      status: 'ok',
      service: 'campus-kabar-api',
      database: 'up',
      uptime_seconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(`[api] health check failed: ${error.message}`);

    res.status(503).json({
      status: 'error',
      service: 'campus-kabar-api',
      database: 'down',
      message: 'Database health check failed',
      timestamp: new Date().toISOString(),
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/post-revisions', postRevisionRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/pages', pageRoutes);
app.use('/api/settings', settingsRoutes);

// Public SEO files are served from the API so they can be generated from the
// live database. A reverse proxy should expose these at the site root.
app.use('/', seoRoutes);

// Uploaded media lives on the persistent volume. Stored paths contain a UUID
// and never change, so the bytes are immutable and can be cached hard. The
// directory is served read-only: no directory listings, no dotfiles, and only
// safe methods.
app.use(
  '/uploads',
  (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return res.status(405).json({
        error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' },
      });
    }
    return next();
  },
  express.static(env.storage.mediaDir, {
    index: false,
    dotfiles: 'deny',
    redirect: false,
    maxAge: '365d',
    immutable: true,
  }),
);

// The built single-page app, served from the same origin as the API so the
// browser keeps using relative /api requests and a same-site refresh cookie.
// Hashed assets under /assets are immutable; index.html must never be cached,
// or a returning browser boots a stale bundle against a newer API.
if (env.frontend.available) {
  app.use(
    express.static(env.frontend.distPath, {
      index: false,
      dotfiles: 'ignore',
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    }),
  );

  // Client-side routing fallback. Only GET/HEAD requests for paths the API
  // does not own fall through to the app shell, so an unknown /api or
  // /uploads path still returns the JSON 404 below instead of HTML.
  app.get(/^\/(?!api\/|uploads\/).*/, (req, res, next) => {
    res.sendFile(path.join(env.frontend.distPath, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
}

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  });
});

// Deliberately generic messages for errors that did not originate from an
// HttpError. This keeps parser, database and framework details out of 4xx
// responses while still allowing service-layer validation messages.
const SAFE_4XX_MESSAGES = {
  400: 'Invalid request',
  401: 'Authentication required',
  403: 'Forbidden',
  404: 'Not found',
  405: 'Method not allowed',
  409: 'Request conflicts with the current state',
  413: 'Request body is too large',
  415: 'Unsupported media type',
  422: 'Invalid request',
  429: 'Too many requests',
};

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let status;
  let code;
  let message;

  if (isHttpError(error)) {
    status = error.status;
    code = error.code;
    message = error.message;
  } else {
    status = Number.isInteger(error.status) ? error.status : 500;
    code = status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR';
    message =
      status >= 500
        ? 'An unexpected error occurred'
        : SAFE_4XX_MESSAGES[status] || 'Request failed';
  }

  if (status >= 500) {
    console.error('[api] unhandled error:', error);
  }

  res.status(status).json({
    error: { code, message },
  });
});

module.exports = app;
