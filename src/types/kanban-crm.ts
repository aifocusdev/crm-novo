// =====================================================
// KANBAN CRM TYPES - AI FOCUS COMPANY
// =====================================================

export type CardPriority = 'low' | 'medium' | 'high' | 'urgent';
export type PipelineType = 'sales' | 'support' | 'recruitment' | 'custom';

// Database types
export type KanbanPipeline = {
  id: string;
  organization_id: string;
  name: string;
  description?: string | null;
  type?: PipelineType | null;
  color?: string | null;
  icon?: string | null;
  is_active: boolean;
  position?: number | null;
  created_at: string;
  updated_at: string;
};

export type KanbanColumn = {
  id: string;
  pipeline_id: string;
  name: string;
  color?: string | null;
  position: number;
  is_final_stage: boolean;
  automation_rules?: Record<string, any>;
  created_at: string;
};

export type KanbanCard = {
  id: string;
  organization_id: string;
  pipeline_id: string;
  column_id: string;
  title: string;
  description?: string | null;
  value?: number | null;
  priority?: CardPriority | null;
  position?: number | null;
  company_id?: string | null;
  contact_id?: string | null;
  owner_id?: string | null;
  assigned_to?: string[];
  due_date?: string | null;
  completed_at?: string | null;
  is_archived: boolean;
  tags?: string[];
  custom_fields?: Record<string, any>;
  attachments?: any[];
  created_at: string;
  updated_at: string;
  created_by?: string | null;
};

// Insert types
export type KanbanPipelineInsert = Omit<
  KanbanPipeline,
  'id' | 'created_at' | 'updated_at'
> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type KanbanColumnInsert = Omit<KanbanColumn, 'id' | 'created_at'> & {
  id?: string;
  created_at?: string;
};

export type KanbanCardInsert = Omit<KanbanCard, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

// Update types
export type KanbanPipelineUpdate = Partial<
  Omit<KanbanPipeline, 'id' | 'organization_id' | 'created_at' | 'updated_at'>
>;

export type KanbanColumnUpdate = Partial<
  Omit<KanbanColumn, 'id' | 'pipeline_id' | 'created_at'>
>;

export type KanbanCardUpdate = Partial<
  Omit<KanbanCard, 'id' | 'organization_id' | 'created_at' | 'updated_at'>
>;

// Extended types with relations
export type KanbanPipelineWithColumns = KanbanPipeline & {
  columns: KanbanColumn[];
};

export type KanbanCardWithRelations = KanbanCard & {
  company?: {
    id: string;
    name: string;
    logo_url?: string | null;
  } | null;
  contact?: {
    id: string;
    first_name: string;
    last_name?: string | null;
    full_name?: string;
  } | null;
  owner?: {
    id: string;
    name?: string;
    avatar_url?: string | null;
  } | null;
};

export type KanbanColumnWithCards = KanbanColumn & {
  cards: KanbanCardWithRelations[];
};

export type KanbanBoardData = {
  pipeline: KanbanPipeline;
  columns: KanbanColumnWithCards[];
};

// Filter types
export type CardFilters = {
  pipeline_id?: string;
  column_id?: string;
  company_id?: string;
  contact_id?: string;
  owner_id?: string;
  assigned_to?: string;
  priority?: CardPriority;
  tags?: string[];
  is_archived?: boolean;
  search?: string;
  due_date_from?: string;
  due_date_to?: string;
};

export type PipelineFilters = {
  type?: PipelineType;
  is_active?: boolean;
  search?: string;
};

// Pipeline templates
export type PipelineTemplate = {
  name: string;
  description: string;
  type: PipelineType;
  color: string;
  icon: string;
  columns: {
    name: string;
    color: string;
    is_final_stage: boolean;
  }[];
};

// Card move data
export type CardMoveData = {
  cardId: string;
  sourceColumnId: string;
  destinationColumnId: string;
  sourcePosition: number;
  destinationPosition: number;
};

// Drag and drop types
export type DragItem = {
  id: string;
  type: 'card' | 'column';
  columnId?: string;
};
