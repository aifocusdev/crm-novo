// =====================================================
// TASKS TYPES (Baseados na estrutura real do Supabase)
// =====================================================

// Status do banco: todo, in_progress, review, done, cancelled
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

export interface TaskTableRow extends Task {
  // Campos adicionais para a tabela se necessário
}

// Status labels em português
export const TASK_STATUS_OPTIONS: { value: TaskStatus; label: string; color: 'default' | 'info' | 'warning' | 'success' | 'error' }[] = [
  { value: 'todo', label: 'A Fazer', color: 'default' },
  { value: 'in_progress', label: 'Em Andamento', color: 'info' },
  { value: 'review', label: 'Em Revisão', color: 'warning' },
  { value: 'done', label: 'Concluída', color: 'success' },
  { value: 'cancelled', label: 'Cancelada', color: 'error' },
];

// Priority labels em português
export const TASK_PRIORITY_OPTIONS: { value: TaskPriority; label: string; color: 'default' | 'info' | 'warning' | 'error' }[] = [
  { value: 'low', label: 'Baixa', color: 'default' },
  { value: 'medium', label: 'Média', color: 'info' },
  { value: 'high', label: 'Alta', color: 'warning' },
  { value: 'urgent', label: 'Urgente', color: 'error' },
];

// Helper para obter config de status
export function getTaskStatusConfig(status: TaskStatus) {
  return TASK_STATUS_OPTIONS.find((opt) => opt.value === status) || TASK_STATUS_OPTIONS[0];
}

// Helper para obter config de prioridade
export function getTaskPriorityConfig(priority: TaskPriority) {
  return TASK_PRIORITY_OPTIONS.find((opt) => opt.value === priority) || TASK_PRIORITY_OPTIONS[1];
}
