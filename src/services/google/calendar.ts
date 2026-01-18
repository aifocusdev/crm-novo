'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// GOOGLE CALENDAR API SERVICE
// =====================================================

const GOOGLE_CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

// =====================================================
// TYPES
// =====================================================

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  colorId?: string;
  status?: 'confirmed' | 'tentative' | 'cancelled';
  htmlLink?: string;
  created?: string;
  updated?: string;
  creator?: {
    email?: string;
    displayName?: string;
  };
  organizer?: {
    email?: string;
    displayName?: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: 'needsAction' | 'declined' | 'tentative' | 'accepted';
  }>;
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{
      method: 'email' | 'popup';
      minutes: number;
    }>;
  };
  recurrence?: string[];
}

export interface GoogleCalendarList {
  kind: string;
  etag: string;
  summary: string;
  description?: string;
  updated: string;
  timeZone: string;
  accessRole: string;
  nextPageToken?: string;
  items: GoogleCalendarEvent[];
}

export interface GoogleCalendar {
  id: string;
  summary: string;
  description?: string;
  timeZone?: string;
  colorId?: string;
  backgroundColor?: string;
  foregroundColor?: string;
  accessRole?: string;
  primary?: boolean;
}

export interface CalendarEventInput {
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  colorId?: string;
  attendees?: Array<{ email: string }>;
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{
      method: 'email' | 'popup';
      minutes: number;
    }>;
  };
  recurrence?: string[];
}

// Color mapping for Google Calendar
export const GOOGLE_CALENDAR_COLORS: Record<string, { background: string; foreground: string }> = {
  '1': { background: '#a4bdfc', foreground: '#1d1d1d' }, // Lavender
  '2': { background: '#7ae7bf', foreground: '#1d1d1d' }, // Sage
  '3': { background: '#dbadff', foreground: '#1d1d1d' }, // Grape
  '4': { background: '#ff887c', foreground: '#1d1d1d' }, // Flamingo
  '5': { background: '#fbd75b', foreground: '#1d1d1d' }, // Banana
  '6': { background: '#ffb878', foreground: '#1d1d1d' }, // Tangerine
  '7': { background: '#46d6db', foreground: '#1d1d1d' }, // Peacock
  '8': { background: '#e1e1e1', foreground: '#1d1d1d' }, // Graphite
  '9': { background: '#5484ed', foreground: '#ffffff' }, // Blueberry
  '10': { background: '#51b749', foreground: '#ffffff' }, // Basil
  '11': { background: '#dc2127', foreground: '#ffffff' }, // Tomato
};

// =====================================================
// HELPER FUNCTIONS
// =====================================================

async function getAccessToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.provider_token || null;
}

async function makeRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error('Não autenticado com Google. Faça login novamente com sua conta Google.');
  }

  const response = await fetch(`${GOOGLE_CALENDAR_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: response.statusText } }));

    if (response.status === 401) {
      throw new Error('Token do Google expirado. Faça login novamente.');
    }

    throw new Error(error.error?.message || `Erro na API do Google: ${response.status}`);
  }

  return response.json();
}

// =====================================================
// GOOGLE CALENDAR SERVICE
// =====================================================

export const googleCalendarService = {
  /**
   * Check if user is connected to Google Calendar
   */
  async isConnected(): Promise<boolean> {
    const accessToken = await getAccessToken();
    return !!accessToken;
  },

  /**
   * Get user's calendar list
   */
  async getCalendarList(): Promise<GoogleCalendar[]> {
    const response = await makeRequest<{ items: GoogleCalendar[] }>('/users/me/calendarList');
    return response.items || [];
  },

  /**
   * Get primary calendar
   */
  async getPrimaryCalendar(): Promise<GoogleCalendar | null> {
    const calendars = await this.getCalendarList();
    return calendars.find(cal => cal.primary) || calendars[0] || null;
  },

  /**
   * List events from a calendar
   */
  async listEvents(
    calendarId: string = 'primary',
    options?: {
      timeMin?: string;
      timeMax?: string;
      maxResults?: number;
      singleEvents?: boolean;
      orderBy?: 'startTime' | 'updated';
    }
  ): Promise<GoogleCalendarEvent[]> {
    const params = new URLSearchParams();

    if (options?.timeMin) params.append('timeMin', options.timeMin);
    if (options?.timeMax) params.append('timeMax', options.timeMax);
    if (options?.maxResults) params.append('maxResults', String(options.maxResults));
    if (options?.singleEvents !== undefined) params.append('singleEvents', String(options.singleEvents));
    if (options?.orderBy) params.append('orderBy', options.orderBy);

    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await makeRequest<GoogleCalendarList>(`/calendars/${encodeURIComponent(calendarId)}/events${query}`);

    return response.items || [];
  },

  /**
   * Get a single event
   */
  async getEvent(calendarId: string, eventId: string): Promise<GoogleCalendarEvent> {
    return makeRequest<GoogleCalendarEvent>(`/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`);
  },

  /**
   * Create a new event
   */
  async createEvent(calendarId: string = 'primary', event: CalendarEventInput): Promise<GoogleCalendarEvent> {
    return makeRequest<GoogleCalendarEvent>(`/calendars/${encodeURIComponent(calendarId)}/events`, {
      method: 'POST',
      body: JSON.stringify(event),
    });
  },

  /**
   * Update an event
   */
  async updateEvent(
    calendarId: string,
    eventId: string,
    event: Partial<CalendarEventInput>
  ): Promise<GoogleCalendarEvent> {
    return makeRequest<GoogleCalendarEvent>(`/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`, {
      method: 'PATCH',
      body: JSON.stringify(event),
    });
  },

  /**
   * Delete an event
   */
  async deleteEvent(calendarId: string, eventId: string): Promise<void> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      throw new Error('Não autenticado com Google.');
    }

    const response = await fetch(
      `${GOOGLE_CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok && response.status !== 204) {
      throw new Error('Erro ao deletar evento do Google Calendar');
    }
  },

  /**
   * Move an event to a different time
   */
  async moveEvent(
    calendarId: string,
    eventId: string,
    newStart: string,
    newEnd: string,
    allDay: boolean = false
  ): Promise<GoogleCalendarEvent> {
    const eventUpdate: Partial<CalendarEventInput> = allDay
      ? {
          start: { date: newStart.split('T')[0] },
          end: { date: newEnd.split('T')[0] },
        }
      : {
          start: { dateTime: newStart, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
          end: { dateTime: newEnd, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
        };

    return this.updateEvent(calendarId, eventId, eventUpdate);
  },

  /**
   * Convert Google Calendar event to our app format
   */
  convertToAppEvent(googleEvent: GoogleCalendarEvent): {
    id: string;
    title: string;
    description: string;
    start: Date;
    end: Date;
    allDay: boolean;
    color: string;
    googleEventId: string;
    htmlLink?: string;
  } {
    const start = googleEvent.start.dateTime
      ? new Date(googleEvent.start.dateTime)
      : new Date(googleEvent.start.date!);

    const end = googleEvent.end.dateTime
      ? new Date(googleEvent.end.dateTime)
      : new Date(googleEvent.end.date!);

    const allDay = !googleEvent.start.dateTime;

    // Get color from colorId or use default
    const colorInfo = googleEvent.colorId
      ? GOOGLE_CALENDAR_COLORS[googleEvent.colorId]
      : GOOGLE_CALENDAR_COLORS['9']; // Default to Blueberry

    return {
      id: googleEvent.id,
      title: googleEvent.summary || '(Sem título)',
      description: googleEvent.description || '',
      start,
      end,
      allDay,
      color: colorInfo?.background || '#5484ed',
      googleEventId: googleEvent.id,
      htmlLink: googleEvent.htmlLink,
    };
  },

  /**
   * Convert our app event to Google Calendar format
   */
  convertToGoogleEvent(appEvent: {
    title: string;
    description?: string;
    start: Date | string | number;
    end: Date | string | number;
    allDay?: boolean;
    color?: string;
  }): CalendarEventInput {
    const startDate = appEvent.start instanceof Date ? appEvent.start : new Date(appEvent.start);
    const endDate = appEvent.end instanceof Date ? appEvent.end : new Date(appEvent.end);
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Find colorId from hex color
    let colorId = '9'; // Default
    if (appEvent.color) {
      const colorEntry = Object.entries(GOOGLE_CALENDAR_COLORS).find(
        ([, value]) => value.background.toLowerCase() === appEvent.color?.toLowerCase()
      );
      if (colorEntry) {
        colorId = colorEntry[0];
      }
    }

    if (appEvent.allDay) {
      return {
        summary: appEvent.title,
        description: appEvent.description,
        start: { date: startDate.toISOString().split('T')[0] },
        end: { date: endDate.toISOString().split('T')[0] },
        colorId,
      };
    }

    return {
      summary: appEvent.title,
      description: appEvent.description,
      start: { dateTime: startDate.toISOString(), timeZone },
      end: { dateTime: endDate.toISOString(), timeZone },
      colorId,
    };
  },

  /**
   * Fetch events for a date range and convert to app format
   */
  async fetchEventsForRange(startDate: Date, endDate: Date): Promise<Array<{
    id: string;
    title: string;
    description: string;
    start: Date;
    end: Date;
    allDay: boolean;
    color: string;
    googleEventId: string;
    htmlLink?: string;
  }>> {
    const events = await this.listEvents('primary', {
      timeMin: startDate.toISOString(),
      timeMax: endDate.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 250,
    });

    return events
      .filter(event => event.status !== 'cancelled')
      .map(event => this.convertToAppEvent(event));
  },
};

export default googleCalendarService;
