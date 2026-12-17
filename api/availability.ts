import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  method?: string;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const STUDIO_WINDOWS = [
  { label: '10:00 AM (BDT / UTC+6)', utcHour: 4, utcMinute: 0 },
  { label: '11:30 AM (BDT / UTC+6)', utcHour: 5, utcMinute: 30 },
  { label: '02:00 PM (BDT / UTC+6)', utcHour: 8, utcMinute: 0 },
  { label: '04:00 PM (BDT / UTC+6)', utcHour: 10, utcMinute: 0 },
  { label: '06:30 PM (BDT / UTC+6)', utcHour: 12, utcMinute: 30 },
  { label: '08:30 PM (BDT / UTC+6)', utcHour: 14, utcMinute: 30 },
];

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
    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  let rawDate = typeof req.query?.date === 'string' ? req.query.date.trim() : '';
  if (!rawDate && req.url) {
    try {
      const parsed = new URL(req.url, 'https://floraxen-labs.vercel.app');
      rawDate = parsed.searchParams.get('date')?.trim() || '';
    } catch {
      rawDate = '';
    }
  }

  if (!DATE_REGEX.test(rawDate)) {
    return sendJson(res, 400, {
      ok: false,
      googleCalendarConfigured: false,
      error: 'Please select a valid meeting date (YYYY-MM-DD).',
    });
  }

  const parsedDate = new Date(`${rawDate}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.valueOf())) {
    return sendJson(res, 400, {
      ok: false,
      googleCalendarConfigured: false,
      error: 'Invalid calendar date.',
    });
  }

  const minAllowedMs = Date.now() - 12 * 60 * 60 * 1000;
  if (parsedDate.getTime() + 24 * 60 * 60 * 1000 < minAllowedMs) {
    return sendJson(res, 400, {
      ok: false,
      googleCalendarConfigured: false,
      error: 'Please choose today or a future date for your consultation.',
    });
  }

  const baseSlots = STUDIO_WINDOWS.map((win) => {
    const startMs = Date.UTC(
      parsedDate.getUTCFullYear(),
      parsedDate.getUTCMonth(),
      parsedDate.getUTCDate(),
      win.utcHour,
      win.utcMinute,
      0
    );
    const endMs = startMs + 30 * 60 * 1000;
    const isPastSlot = startMs < Date.now() + 30 * 60 * 1000;
    return {
      label: win.label,
      isoStart: new Date(startMs).toISOString(),
      isoEnd: new Date(endMs).toISOString(),
      available: !isPastSlot,
      ...(isPastSlot ? { reason: 'Slot already passed' } : {}),
    };
  });

  const calendarId = process.env.GOOGLE_CALENDAR_ID?.trim();
  const calendarAccessToken = process.env.GOOGLE_CALENDAR_ACCESS_TOKEN?.trim();

  if (!calendarId || !calendarAccessToken) {
    return sendJson(res, 200, {
      ok: true,
      date: rawDate,
      timezone: 'Asia/Dhaka (UTC+6)',
      googleCalendarConfigured: false,
      configurationRequired: ['GOOGLE_CALENDAR_ID', 'GOOGLE_CALENDAR_ACCESS_TOKEN'],
      note: 'Google Calendar FreeBusy sync is not configured yet. Standard Floraxen Labs consultation windows are shown below and manually confirmed by our team.',
      slots: baseSlots,
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${calendarAccessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        timeMin: `${rawDate}T00:00:00Z`,
        timeMax: `${rawDate}T23:59:59Z`,
        items: [{ id: calendarId }],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return sendJson(res, 200, {
        ok: true,
        date: rawDate,
        timezone: 'Asia/Dhaka (UTC+6)',
        googleCalendarConfigured: false,
        configurationRequired: ['GOOGLE_CALENDAR_ID', 'GOOGLE_CALENDAR_ACCESS_TOKEN'],
        note: 'Google Calendar authorization could not be verified. Standard consultation slots are shown for provisional request.',
        slots: baseSlots,
      });
    }

    const data = (await response.json()) as {
      calendars?: Record<string, { busy?: Array<{ start: string; end: string }> }>;
    };
    const busyPeriods = data.calendars?.[calendarId]?.busy || [];

    const checkedSlots = baseSlots.map((slot) => {
      if (!slot.available) return slot;
      const slotStart = Date.parse(slot.isoStart);
      const slotEnd = Date.parse(slot.isoEnd);
      const hasConflict = busyPeriods.some((busy) => {
        const bStart = Date.parse(busy.start);
        const bEnd = Date.parse(busy.end);
        return bStart < slotEnd && bEnd > slotStart;
      });
      return hasConflict ? { ...slot, available: false, reason: 'Booked on calendar' } : slot;
    });

    return sendJson(res, 200, {
      ok: true,
      date: rawDate,
      timezone: 'Asia/Dhaka (UTC+6)',
      googleCalendarConfigured: true,
      note: 'Verified against configured Google Calendar availability.',
      slots: checkedSlots,
    });
  } catch {
    return sendJson(res, 200, {
      ok: true,
      date: rawDate,
      timezone: 'Asia/Dhaka (UTC+6)',
      googleCalendarConfigured: false,
      configurationRequired: ['GOOGLE_CALENDAR_ID', 'GOOGLE_CALENDAR_ACCESS_TOKEN'],
      note: 'Calendar check timed out; standard studio slots are shown for provisional request.',
      slots: baseSlots,
    });
  } finally {
    clearTimeout(timer);
  }
}
