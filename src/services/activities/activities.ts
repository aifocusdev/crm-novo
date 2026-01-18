'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// TYPES
// =====================================================

export type ActivityType =
  | 'call'
  | 'email'
  | 'meeting'
  | 'note'
  | 'task'
  | 'whatsapp'
  | 'status_change'
  | 'document'
  | 'other';

export interface Activity {
  id: string;
  organization_id: string;
  type: ActivityType;
  title: string;
  description?: string | null;
  related_type: 'company' | 'contact' | 'task' | 'contract' | 'proposal';
  related_id: string;
  metadata?: Record<string, any> | null;
  created_by?: string | null;
  created_at: string;
}

export interface ActivityInsert {
  organization_id: string;
  type: ActivityType;
  title: string;
  description?: string | null;
  related_type: 'company' | 'contact' | 'task' | 'contract' | 'proposal';
  related_id: string;
  metadata?: Record<string, any> | null;
  created_by?: string | null;
}

export interface ActivityFilters {
  type?: ActivityType;
  related_type?: string;
  related_id?: string;
  start_date?: string;
  end_date?: string;
  limit?: number;
}

// =====================================================
// TEMPORARY ORGANIZATION ID
// =====================================================

// Organization ID will be handled by RLS in production

// =====================================================
// ACTIVITIES SERVICE
// =====================================================

export const activitiesService = {
  // Listar atividades
  async list(filters?: ActivityFilters): Promise<Activity[]> {
    let query = supabase
      .from('activities')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    if (filters?.related_type) {
      query = query.eq('related_type', filters.related_type);
    }

    if (filters?.related_id) {
      query = query.eq('related_id', filters.related_id);
    }

    if (filters?.start_date) {
      query = query.gte('created_at', filters.start_date);
    }

    if (filters?.end_date) {
      query = query.lte('created_at', filters.end_date);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Erro ao listar atividades:', error);
      return [];
    }

    return (data as Activity[]) || [];
  },

  // Buscar atividade por ID
  async getById(id: string): Promise<Activity | null> {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erro ao buscar atividade:', error);
      return null;
    }

    return data as Activity;
  },

  // Criar atividade
  async create(activity: Omit<ActivityInsert, 'organization_id'>): Promise<Activity | null> {
    const { data, error } = await supabase
      .from('activities')
      .insert(activity)
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar atividade:', error);
      throw new Error(error.message);
    }

    return data as Activity;
  },

  // Excluir atividade
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('activities')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir atividade:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Buscar atividades por entidade
  async getByRelated(relatedType: string, relatedId: string, limit?: number): Promise<Activity[]> {
    return this.list({ related_type: relatedType, related_id: relatedId, limit });
  },

  // Registrar ligacao
  async logCall(relatedType: 'company' | 'contact', relatedId: string, description: string): Promise<Activity | null> {
    return this.create({
      type: 'call',
      title: 'Ligacao realizada',
      description,
      related_type: relatedType,
      related_id: relatedId,
    });
  },

  // Registrar email
  async logEmail(relatedType: 'company' | 'contact', relatedId: string, description: string): Promise<Activity | null> {
    return this.create({
      type: 'email',
      title: 'E-mail enviado',
      description,
      related_type: relatedType,
      related_id: relatedId,
    });
  },

  // Registrar reuniao
  async logMeeting(relatedType: 'company' | 'contact', relatedId: string, description: string): Promise<Activity | null> {
    return this.create({
      type: 'meeting',
      title: 'Reuniao realizada',
      description,
      related_type: relatedType,
      related_id: relatedId,
    });
  },

  // Registrar nota
  async logNote(relatedType: 'company' | 'contact', relatedId: string, description: string): Promise<Activity | null> {
    return this.create({
      type: 'note',
      title: 'Nota adicionada',
      description,
      related_type: relatedType,
      related_id: relatedId,
    });
  },

  // Registrar mensagem WhatsApp
  async logWhatsApp(relatedType: 'company' | 'contact', relatedId: string, description: string): Promise<Activity | null> {
    return this.create({
      type: 'whatsapp',
      title: 'Mensagem WhatsApp',
      description,
      related_type: relatedType,
      related_id: relatedId,
    });
  },
};
