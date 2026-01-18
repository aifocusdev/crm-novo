import type { Database } from './supabase';

// ----------------------------------------------------------------------

export type ChatConversation = Database['public']['Tables']['chat_conversations']['Row'];
export type ChatConversationInsert = Database['public']['Tables']['chat_conversations']['Insert'];
export type ChatConversationUpdate = Database['public']['Tables']['chat_conversations']['Update'];

export type ChatMessage = Database['public']['Tables']['chat_messages']['Row'];
export type ChatMessageInsert = Database['public']['Tables']['chat_messages']['Insert'];
export type ChatMessageUpdate = Database['public']['Tables']['chat_messages']['Update'];

// ----------------------------------------------------------------------

export type ChatChannel = 'whatsapp' | 'telegram' | 'chat' | 'email' | 'phone';
export type ChatStatus = 'open' | 'pending' | 'resolved' | 'closed';
export type ChatPriority = 'low' | 'medium' | 'high' | 'urgent';
export type MessageSenderType = 'user' | 'contact' | 'system' | 'bot';
export type MessageContentType = 'text' | 'image' | 'file' | 'audio' | 'video' | 'location';

// ----------------------------------------------------------------------

export type ChatConversationWithRelations = ChatConversation & {
  company?: {
    id: string;
    name: string;
    logo_url: string | null;
  };
  contact?: {
    id: string;
    first_name: string;
    last_name: string | null;
    avatar_url: string | null;
  };
  assigned_user?: {
    id: string;
    email: string;
    full_name: string | null;
  };
  last_message?: ChatMessage;
};

export type ChatMessageWithRelations = ChatMessage & {
  sender?: {
    id: string;
    email: string;
    full_name: string | null;
  };
  quoted_message?: ChatMessage;
};

// ----------------------------------------------------------------------

export type ConversationFilters = {
  status?: ChatStatus[];
  channel?: ChatChannel[];
  assigned_to?: string;
  company_id?: string;
  contact_id?: string;
  search?: string;
  priority?: ChatPriority[];
};

export type MessageFilters = {
  conversation_id?: string;
  sender_type?: MessageSenderType[];
  content_type?: MessageContentType[];
  is_read?: boolean;
};

// ----------------------------------------------------------------------

export type MessageAttachment = {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
};

// ----------------------------------------------------------------------

// WAHA (WhatsApp HTTP API) Types
export type WahaInstance = {
  id: string;
  name: string;
  status: 'WORKING' | 'FAILED' | 'SCAN_QR_CODE' | 'STARTING';
  qr?: string;
};

export type WahaMessage = {
  id: string;
  from: string;
  to: string;
  body: string;
  timestamp: number;
  hasMedia: boolean;
};
