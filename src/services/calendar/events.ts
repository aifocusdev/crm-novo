'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// TYPES
// =====================================================

export interface CalendarEvent {
  id: string;
  organization_id: string;
  title: string;
  description?: string | null;
  start_date: string;
  end_date: string;
  all_day: boolean;
  color?: string | null;
  location?: string | null;
  attendees?: string[] | null;
  reminder_minutes?: number | null;
  recurrence_rule?: string | null;
  related_type?: 'company' | 'contact' | 'task' | 'contract' | null;
  related_id?: string | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarEventInsert {
  organization_id: string;
  title: string;
  description?: string | null;
  start_date: string;
  end_date: string;
  all_day?: boolean;
  color?: string | null;
  location?: string | null;
  attendees?: string[] | null;
  reminder_minutes?: number | null;
  recurrence_rule?: string | null;
  related_type?: 'company' | 'contact' | 'task' | 'contract' | null;
  related_id?: string | null;
  created_by?: string | null;
}

export interface CalendarEventUpdate {
  title?: string;
  description?: string | null;
  start_date?: string;
  end_date?: string;
  all_day?: boolean;
  color?: string | null;
  location?: string | null;
  attendees?: string[] | null;
  reminder_minutes?: number | null;
  recurrence_rule?: string | null;
  related_type?: 'company' | 'contact' | 'task' | 'contract' | null;
  related_id?: string | null;
}

export interface CalendarEventFilters {
  start?: string;
  end?: string;
  color?: string;
  related_type?: string;
  related_id?: string;
}

// =====================================================
// TEMPORARY ORGANIZATION ID
// =====================================================

// Organization ID will be handled by RLS in production

// =====================================================
// CALENDAR EVENTS SERVICE
// =====================================================

export const calendarEventsService = {
  // Listar eventos
  async list(filters?: CalendarEventFilters): Promise<CalendarEvent[]> {
    let query = supabase
      .from('calendar_events')
      .select('*')
      .order('start_date', { ascending: true });

    if (filters?.start) {
      query = query.gte('start_date', filters.start);
    }

    if (filters?.end) {
      query = query.lte('end_date', filters.end);
    }

    if (filters?.color) {
      query = query.eq('color', filters.color);
    }

    if (filters?.related_type) {
      query = query.eq('related_type', filters.related_type);
    }

    if (filters?.related_id) {
      query = query.eq('related_id', filters.related_id);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao listar eventos:', error);
      return [];
    }

    return (data as CalendarEvent[]) || [];
  },

  // Buscar evento por ID
  async getById(id: string): Promise<CalendarEvent | null> {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erro ao buscar evento:', error);
      return null;
    }

    return data as CalendarEvent;
  },

  // Criar evento
  async create(event: Omit<CalendarEventInsert, 'organization_id'>): Promise<CalendarEvent | null> {
    const { data, error } = await supabase
      .from('calendar_events')
      .insert(event)
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar evento:', error);
      throw new Error(error.message);
    }

    return data as CalendarEvent;
  },

  // Atualizar evento
  async update(id: string, event: CalendarEventUpdate): Promise<CalendarEvent | null> {
    const { data, error } = await supabase
      .from('calendar_events')
      .update({
        ...event,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar evento:', error);
      throw new Error(error.message);
    }

    return data as CalendarEvent;
  },

  // Excluir evento
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir evento:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Mover evento (arrastar e soltar)
  async moveEvent(id: string, startDate: string, endDate: string): Promise<CalendarEvent | null> {
    return this.update(id, { start_date: startDate, end_date: endDate });
  },

  // Buscar eventos por período
  async getByDateRange(start: string, end: string): Promise<CalendarEvent[]> {
    return this.list({ start, end });
  },

  // Buscar eventos relacionados a uma entidade
  async getByRelated(relatedType: string, relatedId: string): Promise<CalendarEvent[]> {
    return this.list({ related_type: relatedType, related_id: relatedId });
  },
};
