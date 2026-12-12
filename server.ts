import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { handleContactSubmission } from './server/contactService';
import { checkWebsitePreviewability } from './server/previewCheckService';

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
const disableHmr = process.env.DISABLE_HMR === 'true';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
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

  if (!isProduction) {
    const vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        ...(disableHmr ? { hmr: false, ws: false } : {}),
      },
      appType: 'spa',
    }).catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
      process.exit(1);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (req, res) => {
      if (req.path !== '/') {
        const cleanHtml = path.join(distDir, `${req.path.replace(/^\/+|\/+$/g, '')}.html`);
        if (fs.existsSync(cleanHtml)) {
          return res.sendFile(cleanHtml);
        }
        const nestedIndex = path.join(distDir, req.path, 'index.html');
        if (fs.existsSync(nestedIndex)) {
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
