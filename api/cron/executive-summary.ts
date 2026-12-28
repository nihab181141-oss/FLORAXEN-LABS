import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleScheduledExecutiveSummary } from '../../server/executiveSummaryService.js';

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
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  try {
    const rawAuth = req.headers.authorization;
    const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
    const force = req.query?.force === '1' || req.query?.force === 'true';
    const result = await handleScheduledExecutiveSummary(authHeader, force);
    return sendJson(res, result.statusCode, result.body);
  } catch (err) {
    console.error('Unhandled /api/cron/executive-summary error:', err);
    return sendJson(res, 500, {
      ok: false,
      sent: false,
      error: 'Unexpected error while running scheduled executive summary.',
    });
  }
}
