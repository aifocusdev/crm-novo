'use client';

import { supabase } from 'src/lib/supabase';
import { googleCalendarService } from 'src/services/google';

// =====================================================
// TYPES (Baseados na estrutura real do Supabase)
// =====================================================

// Status: todo, in_progress, review, done, cancelled
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  organization_id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  start_date?: string | null;
  due_date?: string | null;
  completed_at?: string | null;
  company_id?: string | null;
  contact_id?: string | null;
  kanban_card_id?: string | null;
  parent_task_id?: string | null;
  assigned_to?: string | null;
  google_calendar_event_id?: string | null;
  tags?: string[] | null;
  attachments?: any[] | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
  // Relacionamentos
  company?: { id: string; name: string } | null;
  contact?: { id: string; first_name: string; last_name: string } | null;
}

export interface TaskInsert {
  organization_id?: string;
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  start_date?: string | null;
  due_date?: string | null;
  company_id?: string | null;
  contact_id?: string | null;
  assigned_to?: string | null;
  tags?: string[] | null;
  google_calendar_event_id?: string | null;
}

export interface TaskUpdate {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  start_date?: string | null;
  due_date?: string | null;
  completed_at?: string | null;
  company_id?: string | null;
  contact_id?: string | null;
  assigned_to?: string | null;
  tags?: string[] | null;
  google_calendar_event_id?: string | null;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigned_to?: string;
  company_id?: string;
  contact_id?: string;
  due_before?: string;
  due_after?: string;
  search?: string;
}

// =====================================================
// HELPERS
// =====================================================

async function getOrganizationId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Usuário não autenticado');
  }

  // Buscar organization do usuário
  const { data: member } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single();

  if (member?.organization_id) {
    return member.organization_id;
  }

  throw new Error('Usuário sem organização');
}

// =====================================================
// TASKS SERVICE
// =====================================================

export const tasksService = {
  // Listar tarefas
  async list(filters?: TaskFilters): Promise<Task[]> {
    try {
      const orgId = await getOrganizationId();

      let query = supabase
        .from('tasks')
        .select(`
          *,
          company:crm_companies(id, name),
          contact:crm_contacts(id, first_name, last_name)
        `)
        .eq('organization_id', orgId)
        .order('due_date', { ascending: true, nullsFirst: false });

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }

      if (filters?.priority) {
        query = query.eq('priority', filters.priority);
      }

      if (filters?.assigned_to) {
        query = query.eq('assigned_to', filters.assigned_to);
      }

      if (filters?.company_id) {
        query = query.eq('company_id', filters.company_id);
      }

      if (filters?.contact_id) {
        query = query.eq('contact_id', filters.contact_id);
      }

      if (filters?.due_before) {
        query = query.lte('due_date', filters.due_before);
      }

      if (filters?.due_after) {
        query = query.gte('due_date', filters.due_after);
      }

      if (filters?.search) {
        query = query.ilike('title', `%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erro ao listar tarefas:', error);
        return [];
      }

      return (data as Task[]) || [];
    } catch (error) {
      console.error('Erro ao listar tarefas:', error);
      return [];
    }
  },

  // Buscar tarefa por ID
  async getById(id: string): Promise<Task | null> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        company:crm_companies(id, name),
        contact:crm_contacts(id, first_name, last_name)
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erro ao buscar tarefa:', error);
      return null;
    }

    return data as Task;
  },

  // Criar tarefa
  async create(task: TaskInsert): Promise<Task | null> {
    try {
      const orgId = await getOrganizationId();
      const { data: { user } } = await supabase.auth.getUser();

      let googleCalendarEventId: string | null = null;

      // Tentar criar evento no Google Calendar se tiver due_date
      if (task.due_date) {
        try {
          const isConnected = await googleCalendarService.isConnected();
          if (isConnected) {
            const startDate = new Date(task.due_date);
            const endDate = new Date(startDate);
            endDate.setHours(endDate.getHours() + 1); // Evento de 1 hora

            const calendarEvent = await googleCalendarService.createEvent('primary', {
              summary: `📋 ${task.title}`,
              description: task.description || undefined,
              start: {
                dateTime: startDate.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              },
              end: {
                dateTime: endDate.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              },
              colorId: this.getPriorityColorId(task.priority || 'medium'),
            });

            if (calendarEvent?.id) {
              googleCalendarEventId = calendarEvent.id;
            }
          }
        } catch (calendarError) {
          console.warn('Erro ao criar evento no Google Calendar:', calendarError);
          // Continua sem o evento do calendário
        }
      }

      const { data, error } = await supabase
        .from('tasks')
        .insert({
          ...task,
          organization_id: orgId,
          status: task.status || 'todo',
          priority: task.priority || 'medium',
          created_by: user?.id,
          google_calendar_event_id: googleCalendarEventId,
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar tarefa:', error);
        throw new Error(error.message);
      }

      return data as Task;
    } catch (error: any) {
      console.error('Erro ao criar tarefa:', error);
      throw error;
    }
  },

  // Mapear prioridade para cor do Google Calendar
  getPriorityColorId(priority: TaskPriority): string {
    // Google Calendar color IDs:
    // 11 = Red (Urgent), 5 = Yellow (High), 9 = Blue (Medium), 8 = Gray (Low)
    switch (priority) {
      case 'urgent': return '11';
      case 'high': return '5';
      case 'medium': return '9';
      case 'low': return '8';
      default: return '9';
    }
  },

  // Atualizar tarefa
  async update(id: string, task: TaskUpdate): Promise<Task | null> {
    // Buscar tarefa atual para pegar o google_calendar_event_id
    const currentTask = await this.getById(id);

    const updateData: any = {
      ...task,
      updated_at: new Date().toISOString(),
    };

    // Se marcando como concluída, registra a data
    if (task.status === 'done' && !task.completed_at) {
      updateData.completed_at = new Date().toISOString();
    }

    // Sincronizar com Google Calendar
    try {
      const isConnected = await googleCalendarService.isConnected();
      if (isConnected) {
        // Se já tem evento no Google Calendar, atualizar
        if (currentTask?.google_calendar_event_id) {
          const updatePayload: any = {};

          if (task.title) {
            updatePayload.summary = `📋 ${task.title}`;
          }
          if (task.description !== undefined) {
            updatePayload.description = task.description || '';
          }
          if (task.due_date) {
            const startDate = new Date(task.due_date);
            const endDate = new Date(startDate);
            endDate.setHours(endDate.getHours() + 1);

            updatePayload.start = {
              dateTime: startDate.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            };
            updatePayload.end = {
              dateTime: endDate.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            };
          }
          if (task.priority) {
            updatePayload.colorId = this.getPriorityColorId(task.priority);
          }

          // Se concluída, marcar no título
          if (task.status === 'done') {
            updatePayload.summary = `✅ ${task.title || currentTask.title}`;
          }

          if (Object.keys(updatePayload).length > 0) {
            await googleCalendarService.updateEvent('primary', currentTask.google_calendar_event_id, updatePayload);
          }
        }
        // Se não tem evento mas agora tem due_date, criar novo
        else if (task.due_date && !currentTask?.google_calendar_event_id) {
          const startDate = new Date(task.due_date);
          const endDate = new Date(startDate);
          endDate.setHours(endDate.getHours() + 1);

          const calendarEvent = await googleCalendarService.createEvent('primary', {
            summary: `📋 ${task.title || currentTask?.title}`,
            description: task.description || currentTask?.description || undefined,
            start: {
              dateTime: startDate.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            end: {
              dateTime: endDate.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            colorId: this.getPriorityColorId(task.priority || currentTask?.priority || 'medium'),
          });

          if (calendarEvent?.id) {
            updateData.google_calendar_event_id = calendarEvent.id;
          }
        }
      }
    } catch (calendarError) {
      console.warn('Erro ao sincronizar com Google Calendar:', calendarError);
    }

    const { data, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar tarefa:', error);
      throw new Error(error.message);
    }

    return data as Task;
  },

  // Excluir tarefa
  async delete(id: string): Promise<boolean> {
    // Buscar tarefa para pegar o google_calendar_event_id antes de deletar
    const task = await this.getById(id);

    // Deletar evento do Google Calendar se existir
    if (task?.google_calendar_event_id) {
      try {
        const isConnected = await googleCalendarService.isConnected();
        if (isConnected) {
          await googleCalendarService.deleteEvent('primary', task.google_calendar_event_id);
        }
      } catch (calendarError) {
        console.warn('Erro ao deletar evento do Google Calendar:', calendarError);
      }
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir tarefa:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Marcar tarefa como concluída
  async complete(id: string): Promise<Task | null> {
    return this.update(id, {
      status: 'done',
      completed_at: new Date().toISOString(),
    });
  },

  // Reabrir tarefa
  async reopen(id: string): Promise<Task | null> {
    return this.update(id, {
      status: 'todo',
      completed_at: null,
    });
  },

  // Buscar tarefas pendentes
  async getPending(): Promise<Task[]> {
    return this.list({ status: 'todo' });
  },

  // Buscar tarefas atrasadas
  async getOverdue(): Promise<Task[]> {
    const today = new Date().toISOString().split('T')[0];
    const tasks = await this.list({ due_before: today });
    return tasks.filter((t) => t.status !== 'done' && t.status !== 'cancelled');
  },

  // Buscar tarefas para hoje
  async getDueToday(): Promise<Task[]> {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    return this.list({ due_after: today, due_before: tomorrow });
  },

  // Estatísticas
  async getStats(): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
  }> {
    try {
      const orgId = await getOrganizationId();
      const today = new Date().toISOString();

      const { data, error } = await supabase
        .from('tasks')
        .select('status, due_date')
        .eq('organization_id', orgId);

      if (error) {
        console.error('Erro ao buscar estatísticas:', error);
        return { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 };
      }

      const tasks = data || [];

      return {
        total: tasks.length,
        pending: tasks.filter(t => t.status === 'todo').length,
        inProgress: tasks.filter(t => t.status === 'in_progress' || t.status === 'review').length,
        completed: tasks.filter(t => t.status === 'done').length,
        overdue: tasks.filter(t =>
          t.status !== 'done' &&
          t.status !== 'cancelled' &&
          t.due_date &&
          new Date(t.due_date) < new Date(today)
        ).length,
      };
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      return { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 };
    }
  },
};
