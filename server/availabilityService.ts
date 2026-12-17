export interface AvailabilitySlot {
  label: string;
  isoStart: string;
  isoEnd: string;
  available: boolean;
  reason?: string;
}

export interface AvailabilityResult {
  statusCode: number;
  body: {
    ok: boolean;
    error?: string;
    date?: string;
    timezone?: string;
    googleCalendarConfigured: boolean;
    configurationRequired?: string[];
    note?: string;
    slots?: AvailabilitySlot[];
  };
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Studio consultation windows (UTC+6 Dhaka / Asia-Pacific + Europe/US overlap windows)
const STUDIO_WINDOWS = [
  { label: '10:00 AM (BDT / UTC+6)', utcHour: 4, utcMinute: 0 },
  { label: '11:30 AM (BDT / UTC+6)', utcHour: 5, utcMinute: 30 },
  { label: '02:00 PM (BDT / UTC+6)', utcHour: 8, utcMinute: 0 },
  { label: '04:00 PM (BDT / UTC+6)', utcHour: 10, utcMinute: 0 },
  { label: '06:30 PM (BDT / UTC+6)', utcHour: 12, utcMinute: 30 },
  { label: '08:30 PM (BDT / UTC+6)', utcHour: 14, utcMinute: 30 },
];

export async function checkMeetingAvailability(rawDate?: string): Promise<AvailabilityResult> {
  const date = typeof rawDate === 'string' ? rawDate.trim() : '';

  if (!DATE_REGEX.test(date)) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        googleCalendarConfigured: false,
        error: 'Please select a valid meeting date (YYYY-MM-DD).',
      },
    };
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.valueOf())) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        googleCalendarConfigured: false,
        error: 'Invalid calendar date.',
      },
    };
  }

  // Allow today across global timezones (UTC - 12h grace)
  const minAllowedMs = Date.now() - 12 * 60 * 60 * 1000;
  const endOfSelectedDayMs = parsedDate.getTime() + 24 * 60 * 60 * 1000;
  if (endOfSelectedDayMs < minAllowedMs) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        googleCalendarConfigured: false,
        error: 'Please choose today or a future date for your consultation.',
      },
    };
  }

  const baseSlots: AvailabilitySlot[] = STUDIO_WINDOWS.map((win) => {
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
    return {
      statusCode: 200,
      body: {
        ok: true,
        date,
        timezone: 'Asia/Dhaka (UTC+6)',
        googleCalendarConfigured: false,
        configurationRequired: ['GOOGLE_CALENDAR_ID', 'GOOGLE_CALENDAR_ACCESS_TOKEN'],
        note: 'Google Calendar FreeBusy sync is not configured yet. Standard Floraxen Labs consultation windows are shown below and manually confirmed by our team.',
        slots: baseSlots,
      },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const timeMin = `${date}T00:00:00Z`;
    const timeMax = `${date}T23:59:59Z`;

    const response = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${calendarAccessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        timeMin,
        timeMax,
        items: [{ id: calendarId }],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        statusCode: 200,
        body: {
          ok: true,
          date,
          timezone: 'Asia/Dhaka (UTC+6)',
          googleCalendarConfigured: false,
          configurationRequired: ['GOOGLE_CALENDAR_ID', 'GOOGLE_CALENDAR_ACCESS_TOKEN'],
          note: 'Google Calendar authorization could not be verified. Standard consultation slots are shown for provisional request.',
          slots: baseSlots,
        },
      };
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
      return hasConflict
        ? { ...slot, available: false, reason: 'Booked on calendar' }
        : slot;
    });

    return {
      statusCode: 200,
      body: {
        ok: true,
        date,
        timezone: 'Asia/Dhaka (UTC+6)',
        googleCalendarConfigured: true,
        note: 'Verified against configured Google Calendar availability.',
        slots: checkedSlots,
      },
    };
  } catch {
    return {
      statusCode: 200,
      body: {
        ok: true,
        date,
        timezone: 'Asia/Dhaka (UTC+6)',
        googleCalendarConfigured: false,
        configurationRequired: ['GOOGLE_CALENDAR_ID', 'GOOGLE_CALENDAR_ACCESS_TOKEN'],
        note: 'Calendar check timed out; standard studio slots are shown for provisional request.',
        slots: baseSlots,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
