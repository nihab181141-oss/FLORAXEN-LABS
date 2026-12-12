import type { IncomingMessage, ServerResponse } from 'node:http';
import { checkWebsitePreviewability } from '../server/previewCheckService.js';

interface VercelRequest extends IncomingMessage {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
}

function sendJson(res: VercelResponse, statusCode: number, payload: unknown) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(payload);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { ok: false, embeddable: 'unknown', error: 'Method not allowed.' });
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

  const result = await checkWebsitePreviewability(rawUrl, clientIp);
  return sendJson(res, result.statusCode, result.body);
}
