import type { IncomingMessage, ServerResponse } from 'node:http';
import { proxySafeImage } from '../server/previewCheckService.js';

interface VercelRequest extends IncomingMessage {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  send?: (body: Buffer | string) => void;
  json?: (payload: unknown) => void;
}

function sendError(res: VercelResponse, statusCode: number, error: string) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json({ ok: false, error });
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ ok: false, error }));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendError(res, 405, 'Method not allowed.');
  }

  let rawUrl = '';
  const queryUrl = req.query?.url;
  if (typeof queryUrl === 'string') {
    rawUrl = queryUrl;
  } else if (Array.isArray(queryUrl) && typeof queryUrl[0] === 'string') {
    rawUrl = queryUrl[0];
  } else if (req.url) {
    try {
      const parsedReqUrl = new URL(req.url, 'http://localhost');
      rawUrl = parsedReqUrl.searchParams.get('url') || '';
    } catch {
      rawUrl = '';
    }
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket?.remoteAddress || 'unknown';

  const result = await proxySafeImage(rawUrl, clientIp);
  if (result.statusCode !== 200 || !result.buffer || !result.contentType) {
    return sendError(res, result.statusCode, result.error || 'Unable to load image.');
  }

  res.setHeader('Content-Type', result.contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');

  if (typeof res.status === 'function' && typeof res.send === 'function') {
    return res.status(200).send(result.buffer);
  }
  res.statusCode = 200;
  res.end(result.buffer);
}
