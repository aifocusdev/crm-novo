'use client';

import type { SWRConfiguration } from 'swr';
import type { ICalendarEvent } from 'src/types/calendar';

import useSWR, { mutate } from 'swr';
import { useMemo, useState, useEffect, useCallback } from 'react';

import { googleCalendarService } from 'src/services/google';

// ----------------------------------------------------------------------

const CALENDAR_ENDPOINT = 'google-calendar-events';

const swrOptions: SWRConfiguration = {
  revalidateIfStale: true,
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
};

// ----------------------------------------------------------------------

// Map app colors to Google Calendar color IDs
const APP_TO_GOOGLE_COLOR_MAP: Record<string, string> = {
  '#00AB55': '10', // Green -> Basil
  '#1890FF': '9',  // Blue -> Blueberry
  '#54D62C': '2',  // Light Green -> Sage
  '#FFC107': '5',  // Yellow -> Banana
  '#FF4842': '11', // Red -> Tomato
  '#04297A': '9',  // Dark Blue -> Blueberry
  '#7A0C2E': '11', // Dark Red -> Tomato
  '#7A4F01': '6',  // Brown -> Tangerine
  '#103996': '9',  // Blue -> Blueberry
  '#0C53B7': '9',  // Blue -> Blueberry
  '#B78103': '6',  // Orange -> Tangerine
  '#B72136': '11', // Red -> Tomato
  '#7A0916': '11', // Dark Red -> Tomato
  '#003768': '9',  // Dark Blue -> Blueberry
};

// Map Google Calendar colors to app colors
const GOOGLE_TO_APP_COLOR_MAP: Record<string, string> = {
  '1': '#a4bdfc', // Lavender
  '2': '#7ae7bf', // Sage -> Light green
  '3': '#dbadff', // Grape
  '4': '#ff887c', // Flamingo
  '5': '#fbd75b', // Banana -> Yellow
  '6': '#ffb878', // Tangerine -> Orange
  '7': '#46d6db', // Peacock
  '8': '#e1e1e1', // Graphite
  '9': '#5484ed', // Blueberry -> Blue
  '10': '#51b749', // Basil -> Green
  '11': '#dc2127', // Tomato -> Red
};

// ----------------------------------------------------------------------

type EventsData = {
  events: ICalendarEvent[];
  isConnected: boolean;
};

// Fetcher for Google Calendar events
async function fetchGoogleCalendarEvents(): Promise<EventsData> {
  try {
    const isConnected = await googleCalendarService.isConnected();

    if (!isConnected) {
      return { events: [], isConnected: false };
    }

    // Fetch events for next 3 months and past 1 month
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 4, 0);

    const googleEvents = await googleCalendarService.fetchEventsForRange(startDate, endDate);

    // Convert to app format
    const events: ICalendarEvent[] = googleEvents.map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      start: event.start.toISOString(),
      end: event.end.toISOString(),
      allDay: event.allDay,
      color: event.color,
    }));

    return { events, isConnected: true };
  } catch (error) {
    console.error('Error fetching Google Calendar events:', error);
    return { events: [], isConnected: false };
  }
}

export function useGetEvents() {
  const { data, isLoading, error, isValidating } = useSWR<EventsData>(
    CALENDAR_ENDPOINT,
    fetchGoogleCalendarEvents,
    swrOptions
  );

  const memoizedValue = useMemo(() => {
    const events = data?.events.map((event) => ({ ...event, textColor: event.color })) || [];

    return {
      events,
      eventsLoading: isLoading,
      eventsError: error,
      eventsValidating: isValidating,
      eventsEmpty: !isLoading && !isValidating && !data?.events?.length,
      isConnected: data?.isConnected ?? false,
    };
  }, [data, error, isLoading, isValidating]);

  return memoizedValue;
}

// Hook to check Google Calendar connection status
export function useGoogleCalendarConnection() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  const checkConnection = useCallback(async () => {
    setIsChecking(true);
    try {
      const connected = await googleCalendarService.isConnected();
      setIsConnected(connected);
    } catch {
      setIsConnected(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return { isConnected, isChecking, checkConnection };
}

// ----------------------------------------------------------------------

export async function createEvent(eventData: ICalendarEvent) {
  try {
    // Convert to Google Calendar format
    const googleEvent = googleCalendarService.convertToGoogleEvent({
      title: eventData.title,
      description: eventData.description,
      start: eventData.start,
      end: eventData.end,
      allDay: eventData.allDay,
      color: eventData.color,
    });

    // Create event in Google Calendar
    const createdEvent = await googleCalendarService.createEvent('primary', googleEvent);

    // Update local cache with new event
    const appEvent = googleCalendarService.convertToAppEvent(createdEvent);

    mutate(
      CALENDAR_ENDPOINT,
      (currentData: EventsData | undefined) => {
        const currentEvents = currentData?.events || [];
        return {
          events: [
            ...currentEvents,
            {
              id: appEvent.id,
              title: appEvent.title,
              description: appEvent.description,
              start: appEvent.start.toISOString(),
              end: appEvent.end.toISOString(),
              allDay: appEvent.allDay,
              color: appEvent.color,
            },
          ],
          isConnected: true,
        };
      },
      false
    );

    return createdEvent;
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
}

// ----------------------------------------------------------------------

export async function updateEvent(eventData: Partial<ICalendarEvent>) {
  if (!eventData.id) {
    throw new Error('Event ID is required for update');
  }

  try {
    // Convert to Google Calendar format
    const googleEventUpdate: any = {};

    if (eventData.title !== undefined) googleEventUpdate.summary = eventData.title;
    if (eventData.description !== undefined) googleEventUpdate.description = eventData.description;

    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (eventData.start !== undefined || eventData.end !== undefined) {
      if (eventData.allDay) {
        if (eventData.start !== undefined) {
          const startDate = new Date(eventData.start);
          googleEventUpdate.start = { date: startDate.toISOString().split('T')[0] };
        }
        if (eventData.end !== undefined) {
          const endDate = new Date(eventData.end);
          googleEventUpdate.end = { date: endDate.toISOString().split('T')[0] };
        }
      } else {
        if (eventData.start !== undefined) {
          googleEventUpdate.start = { dateTime: new Date(eventData.start).toISOString(), timeZone };
        }
        if (eventData.end !== undefined) {
          googleEventUpdate.end = { dateTime: new Date(eventData.end).toISOString(), timeZone };
        }
      }
    }

    // Map color if provided
    if (eventData.color) {
      const colorId = APP_TO_GOOGLE_COLOR_MAP[eventData.color] || '9';
      googleEventUpdate.colorId = colorId;
    }

    // Update event in Google Calendar
    await googleCalendarService.updateEvent('primary', eventData.id, googleEventUpdate);

    // Update local cache
    mutate(
      CALENDAR_ENDPOINT,
      (currentData: EventsData | undefined) => {
        const currentEvents = currentData?.events || [];
        return {
          events: currentEvents.map((event) =>
            event.id === eventData.id ? { ...event, ...eventData } : event
          ),
          isConnected: true,
        };
      },
      false
    );
  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
}

// ----------------------------------------------------------------------

export async function deleteEvent(eventId: string) {
  try {
    // Delete event from Google Calendar
    await googleCalendarService.deleteEvent('primary', eventId);

    // Update local cache
    mutate(
      CALENDAR_ENDPOINT,
      (currentData: EventsData | undefined) => {
        const currentEvents = currentData?.events || [];
        return {
          events: currentEvents.filter((event) => event.id !== eventId),
          isConnected: true,
        };
      },
      false
    );
  } catch (error) {
    console.error('Error deleting event:', error);
    throw error;
  }
}

// ----------------------------------------------------------------------

// Refresh events from Google Calendar
export async function refreshEvents() {
  await mutate(CALENDAR_ENDPOINT);
}
