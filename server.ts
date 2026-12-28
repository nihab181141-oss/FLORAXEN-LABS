import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { handleContactSubmission } from './server/contactService.js';
import { checkMeetingAvailability } from './server/availabilityService.js';
import { handleNotifyEmail } from './server/notifyEmailService.js';
import {
  handleAdminExecutiveSummary,
  handleScheduledExecutiveSummary,
} from './server/executiveSummaryService.js';
import {
  checkWebsitePreviewability,
  proxySafeImage,
  resolveThumbnailFromUrl,
} from './server/previewCheckService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
function resolvePort(): number {
  const portArgIndex = process.argv.findIndex((arg) => arg === '--port' || arg.startsWith('--port='));
  if (portArgIndex !== -1) {
    const arg = process.argv[portArgIndex];
    const rawPort = arg.startsWith('--port=') ? arg.slice('--port='.length) : process.argv[portArgIndex + 1];
    const parsed = Number(rawPort);
    if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
      return parsed;
    }
  }
  const envPort = Number(process.env.PORT);
  return Number.isInteger(envPort) && envPort > 0 && envPort < 65536 ? envPort : 3000;
}

const PORT = resolvePort();
const isProduction = process.env.NODE_ENV === 'production';
const disableHmr = process.env.DISABLE_HMR !== 'false';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '32kb' }));
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      if (req.path.startsWith('/api/')) {
        return res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
      }
      return res.status(400).type('text/plain').send('Invalid JSON payload.');
    }
    return next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/availability', async (req, res) => {
    try {
      const rawDate = typeof req.query.date === 'string' ? req.query.date : undefined;
      const result = await checkMeetingAvailability(rawDate);
      res.status(result.statusCode).json(result.body);
    } catch (error) {
      console.error('Unhandled /api/availability error:', error);
      res.status(500).json({
        ok: false,
        googleCalendarConfigured: false,
        error: 'Unable to check consultation availability right now.',
      });
    }
  });

  app.post('/api/contact', async (req, res) => {
    try {
      const forwarded = req.headers['x-forwarded-for'];
      const clientIp = Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0].trim()
          : req.ip || 'unknown';

      const result = await handleContactSubmission(req.body, clientIp);
      res.status(result.statusCode).json(result.body);
    } catch (error) {
      console.error('Unhandled /api/contact error:', error);
      res.status(500).json({
        ok: false,
        error: 'Internal server error while processing your request.',
      });
    }
  });

  app.post('/api/notify-email', async (req, res) => {
    try {
      const forwarded = req.headers['x-forwarded-for'];
      const clientIp = Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0].trim()
          : req.ip || 'unknown';
      const authHeader =
        typeof req.headers.authorization === 'string'
          ? req.headers.authorization
          : undefined;

      const result = await handleNotifyEmail(req.body, authHeader, clientIp);
      res.status(result.statusCode).json(result.body);
    } catch (error) {
      console.error('Unhandled /api/notify-email error:', error);
      res.status(500).json({
        ok: false,
        sent: false,
        reason: 'provider_error',
        error: 'Internal server error while sending notification email.',
      });
    }
  });

  app.get('/api/cron/executive-summary', async (req, res) => {
    try {
      const authHeader =
        typeof req.headers.authorization === 'string'
          ? req.headers.authorization
          : undefined;
      const force = req.query.force === '1' || req.query.force === 'true';
      const result = await handleScheduledExecutiveSummary(authHeader, force);
      res.status(result.statusCode).json(result.body);
    } catch (error) {
      console.error('Unhandled /api/cron/executive-summary error:', error);
      res.status(500).json({
        ok: false,
        sent: false,
        error: 'Internal server error while running scheduled executive summary.',
      });
    }
  });

  app.post('/api/executive-summary', async (req, res) => {
    try {
      const authHeader =
        typeof req.headers.authorization === 'string'
          ? req.headers.authorization
          : undefined;
      const result = await handleAdminExecutiveSummary(req.body, authHeader);
      res.status(result.statusCode).json(result.body);
    } catch (error) {
      console.error('Unhandled /api/executive-summary error:', error);
      res.status(500).json({
        ok: false,
        sent: false,
        error: 'Internal server error while sending executive summary.',
      });
    }
  });

  app.get('/api/preview-check', async (req, res) => {
    try {
      const rawUrl = typeof req.query.url === 'string' ? req.query.url : undefined;
      const forwarded = req.headers['x-forwarded-for'];
      const clientIp = Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0].trim()
          : req.ip || 'unknown';

      const result = await checkWebsitePreviewability(rawUrl, clientIp);
      res.status(result.statusCode).json(result.body);
    } catch (error) {
      console.error('Unhandled /api/preview-check error:', error);
      res.status(200).json({
        ok: true,
        embeddable: 'unknown',
        reason: 'Could not verify embed headers ahead of time.',
      });
    }
  });

  app.get('/api/resolve-thumbnail', async (req, res) => {
    try {
      const rawUrl = typeof req.query.url === 'string' ? req.query.url : undefined;
      const forwarded = req.headers['x-forwarded-for'];
      const clientIp = Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0].trim()
          : req.ip || 'unknown';

      const result = await resolveThumbnailFromUrl(rawUrl, clientIp);
      if (result.statusCode === 200 && result.body.ok) {
        res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400');
      }
      res.status(result.statusCode).json(result.body);
    } catch (error) {
      console.error('Unhandled /api/resolve-thumbnail error:', error);
      res.status(200).json({ ok: false, error: 'Unable to resolve thumbnail URL.' });
    }
  });

  app.get('/api/image-proxy', async (req, res) => {
    try {
      const rawUrl = typeof req.query.url === 'string' ? req.query.url : undefined;
      const forwarded = req.headers['x-forwarded-for'];
      const clientIp = Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0].trim()
          : req.ip || 'unknown';

      const result = await proxySafeImage(rawUrl, clientIp);
      if (result.statusCode !== 200 || !result.buffer || !result.contentType) {
        return res.status(result.statusCode).json({ ok: false, error: result.error || 'Unable to load image.' });
      }

      res.setHeader('Content-Type', result.contentType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.status(200).send(result.buffer);
    } catch (error) {
      console.error('Unhandled /api/image-proxy error:', error);
      return res.status(502).json({ ok: false, error: 'Unable to load image.' });
    }
  });

  if (!isProduction) {
    const vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        ...(disableHmr ? { hmr: false, ws: false, watch: null } : {}),
      },
      appType: 'spa',
    }).catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
      process.exit(1);
    });

    app.use(async (req, res, next) => {
      if (
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/brand/') ||
        req.path.startsWith('/images/') ||
        req.path.startsWith('/og/')
      ) {
        const publicAssetPath = path.resolve(__dirname, 'public', req.path.replace(/^\/+/, ''));
        const publicDir = path.resolve(__dirname, 'public');
        if (
          !publicAssetPath.startsWith(publicDir + path.sep) ||
          !fs.existsSync(publicAssetPath)
        ) {
          return res.status(404).type('text/plain').send('Not Found');
        }
      }
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const ASSET_EXTENSION_REGEX = /\.(?:js|mjs|cjs|css|map|png|jpe?g|webp|gif|avif|svg|ico|woff2?|ttf|eot|json|xml|txt|mp3|wav)$/i;

    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );

    app.get('/{*splat}', (req, res) => {
      if (
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/api/') ||
        ASSET_EXTENSION_REGEX.test(req.path)
      ) {
        return res.status(404).type('text/plain').send('Not Found');
      }

      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

      if (req.path !== '/') {
        const safeRel = req.path.replace(/^\/+|\/+$/g, '');
        const cleanHtml = path.resolve(distDir, `${safeRel}.html`);
        if (cleanHtml.startsWith(distDir + path.sep) && fs.existsSync(cleanHtml)) {
          return res.sendFile(cleanHtml);
        }
        const nestedIndex = path.resolve(distDir, safeRel, 'index.html');
        if (nestedIndex.startsWith(distDir + path.sep) && fs.existsSync(nestedIndex)) {
          return res.sendFile(nestedIndex);
        }
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Floraxen Labs server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Floraxen Labs server:', err);
  process.exit(1);
});
