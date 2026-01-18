'use client';

/**
 * WAHA (WhatsApp HTTP API) Integration Service
 */

import type {
  ChatMessage,
  ChatConversation,
  ChatMessageInsert,
  ChatConversationInsert,
} from 'src/types/chat';

import { supabase } from 'src/lib/supabase';

// =====================================================
// WAHA API TYPES
// =====================================================

/**
 * Status da instância WAHA
 */
export type WahaInstanceStatus = 'WORKING' | 'FAILED' | 'SCAN_QR_CODE' | 'STARTING' | 'STOPPED';

/**
 * Instância do WhatsApp no WAHA
 */
export interface WahaInstance {
  id: string;
  name: string;
  status: WahaInstanceStatus;
  engine?: 'GOWS' | 'WEBJS' | 'NOWEB' | 'VENOM';
}

/**
 * Informações da sessão incluindo QR Code
 */
export interface WahaSessionInfo {
  id: string;
  name: string;
  status: WahaInstanceStatus;
  qr?: string; // Base64 QR code image
  me?: {
    id: string;
    pushName?: string;
  };
}

/**
 * Chat do WhatsApp
 */
export interface WahaChat {
  id: string;
  name: string;
  isGroup: boolean;
  timestamp: number;
  lastMessage?: {
    id: string;
    body: string;
    timestamp: number;
    from: string;
    fromMe: boolean;
  };
}

/**
 * Mensagem do WhatsApp
 */
export interface WahaMessage {
  id: string;
  timestamp: number;
  from: string;
  to: string;
  body: string;
  hasMedia: boolean;
  fromMe: boolean;
  chatId: string;
  type?: 'chat' | 'image' | 'video' | 'audio' | 'document' | 'sticker' | 'location';
  mediaUrl?: string;
  caption?: string;
  quotedMsg?: {
    id: string;
    body: string;
  };
}

/**
 * Payload para enviar mensagem de texto
 */
export interface WahaSendTextRequest {
  chatId: string;
  text: string;
  quotedMessageId?: string;
}

/**
 * Payload para enviar mídia
 */
export interface WahaSendMediaRequest {
  chatId: string;
  file: {
    url: string;
    mimetype?: string;
    filename?: string;
  };
  caption?: string;
  quotedMessageId?: string;
}

/**
 * Configuração de webhook
 */
export interface WahaWebhookConfig {
  url: string;
  events?: string[];
  hmac?: {
    key: string;
  };
}

/**
 * Resposta de erro do WAHA
 */
export interface WahaError {
  message: string;
  status?: number;
}

// =====================================================
// CONFIGURATION
// =====================================================

// Organization ID will be handled by RLS in production

/**
 * URL da API do WAHA
 * Usa a rota proxy do Next.js para evitar problemas de CORS
 */
const WAHA_API_URL = '/api/waha';

/**
 * Token de autenticação do WAHA
 * Não é necessário no cliente pois o proxy cuida da autenticação
 */
const WAHA_API_KEY = '';

// =====================================================
// HTTP CLIENT
// =====================================================

/**
 * Cliente HTTP para comunicação com a API do WAHA
 */
class WahaHttpClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey?: string) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.apiKey = apiKey || '';
  }

  /**
   * Executa uma requisição HTTP
   */
  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options?.headers,
    };

    // O proxy Next.js cuida da autenticação com WAHA
    // Não é necessário adicionar X-Api-Key aqui

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error: WahaError = {
          message: `Erro HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
        };

        try {
          const errorData = await response.json();
          error.message = errorData.message || error.message;
        } catch {
          // Ignora erro ao parsear JSON de erro
        }

        throw error;
      }

      // Retorna response vazio para 204 No Content
      if (response.status === 204) {
        return undefined as T;
      }

      return response.json();
    } catch (error: any) {
      if (error.message && error.status) {
        throw error;
      }

      throw {
        message: `Erro ao conectar com WAHA: ${error.message}`,
        status: 0,
      } as WahaError;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// =====================================================
// WAHA API SERVICE
// =====================================================

/**
 * Serviço de integração com WAHA
 */
export const wahaApi = {
  client: new WahaHttpClient(WAHA_API_URL, WAHA_API_KEY),

  // ================================================
  // INSTANCE MANAGEMENT
  // ================================================

  /**
   * Lista todas as instâncias do WhatsApp
   */
  async listInstances(): Promise<WahaInstance[]> {
    try {
      const instances = await this.client.get<any[]>('/sessions');
      // Mapeia as instâncias para o formato esperado
      // WAHA usa "name" como identificador único
      return instances.map((instance) => ({
        id: instance.name, // WAHA usa "name" como ID
        name: instance.name,
        status: instance.status,
        engine: instance.config?.engine || instance.engine,
      }));
    } catch (error: any) {
      console.error('Erro ao listar instâncias WAHA:', {
        message: error.message,
        status: error.status,
        url: `${WAHA_API_URL}/sessions`,
        hasApiKey: !!WAHA_API_KEY
      });
      throw error;
    }
  },

  /**
   * Obtém o status de uma instância e QR code se disponível
   */
  async getInstanceStatus(instanceId: string): Promise<WahaSessionInfo> {
    try {
      return await this.client.get<WahaSessionInfo>(`/sessions/${instanceId}`);
    } catch (error: any) {
      console.error(`Erro ao obter status da instância ${instanceId}:`, error);
      throw new Error('Erro ao obter status da instância do WhatsApp');
    }
  },

  /**
   * Cria uma nova instância do WhatsApp (apenas cria, não inicia)
   */
  async createInstance(instanceId: string, config?: { engine?: 'GOWS' | 'WEBJS' | 'NOWEB' | 'VENOM' }): Promise<WahaSessionInfo> {
    try {
      return await this.client.post<WahaSessionInfo>('/sessions', {
        name: instanceId,
        config: config || { engine: 'GOWS' },
      });
    } catch (error: any) {
      console.error(`Erro ao criar instância ${instanceId}:`, {
        message: error.message,
        status: error.status,
        instanceId,
        config: config || { engine: 'GOWS' },
        url: `${WAHA_API_URL}/sessions`
      });
      throw error;
    }
  },

  /**
   * Inicia uma instância do WhatsApp já existente
   */
  async startInstance(instanceId: string): Promise<WahaSessionInfo> {
    try {
      return await this.client.post<WahaSessionInfo>(`/sessions/${instanceId}/start`);
    } catch (error: any) {
      console.error(`Erro ao iniciar instância ${instanceId}:`, {
        message: error.message,
        status: error.status,
        instanceId,
        url: `${WAHA_API_URL}/sessions/${instanceId}/start`
      });
      throw error;
    }
  },

  /**
   * Cria e inicia uma instância do WhatsApp
   */
  async createAndStartInstance(instanceId: string, config?: { engine?: 'GOWS' | 'WEBJS' | 'NOWEB' | 'VENOM' }): Promise<WahaSessionInfo> {
    try {
      // Primeiro cria a instância
      await this.createInstance(instanceId, config);

      // Aguarda um pouco
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Depois inicia
      return await this.startInstance(instanceId);
    } catch (error: any) {
      console.error(`Erro ao criar e iniciar instância ${instanceId}:`, error);
      throw error;
    }
  },

  /**
   * Para uma instância do WhatsApp
   */
  async stopInstance(instanceId: string): Promise<void> {
    try {
      await this.client.delete(`/sessions/${instanceId}`);
    } catch (error: any) {
      console.error(`Erro ao parar instância ${instanceId}:`, error);
      throw new Error('Erro ao parar instância do WhatsApp');
    }
  },

  /**
   * Obtém o QR code para escanear
   */
  async getQRCode(instanceId: string): Promise<string | null> {
    try {
      const session = await this.getInstanceStatus(instanceId);
      return session.qr || null;
    } catch (error: any) {
      console.error(`Erro ao obter QR code da instância ${instanceId}:`, error);
      throw new Error('Erro ao obter QR code');
    }
  },

  /**
   * Verifica se uma instância está ativa e conectada
   */
  async isInstanceWorking(instanceId: string): Promise<boolean> {
    try {
      const session = await this.getInstanceStatus(instanceId);
      return session.status === 'WORKING';
    } catch {
      return false;
    }
  },

  // ================================================
  // MESSAGING
  // ================================================

  /**
   * Envia uma mensagem de texto
   */
  async sendMessage(
    instanceId: string,
    to: string,
    message: string,
    quotedMessageId?: string
  ): Promise<WahaMessage> {
    try {
      const chatId = this.formatPhoneNumber(to);

      const payload: WahaSendTextRequest = {
        chatId,
        text: message,
        quotedMessageId,
      };

      return await this.client.post<WahaMessage>(
        `/sendText`,
        {
          session: instanceId,
          ...payload,
        }
      );
    } catch (error: any) {
      console.error('Erro ao enviar mensagem:', error);
      throw new Error('Erro ao enviar mensagem pelo WhatsApp');
    }
  },

  /**
   * Envia mídia (imagem, vídeo, documento, etc)
   */
  async sendMedia(
    instanceId: string,
    to: string,
    mediaUrl: string,
    caption?: string,
    quotedMessageId?: string
  ): Promise<WahaMessage> {
    try {
      const chatId = this.formatPhoneNumber(to);

      const payload: WahaSendMediaRequest = {
        chatId,
        file: {
          url: mediaUrl,
        },
        caption,
        quotedMessageId,
      };

      return await this.client.post<WahaMessage>(
        `/sendFile`,
        {
          session: instanceId,
          ...payload,
        }
      );
    } catch (error: any) {
      console.error('Erro ao enviar mídia:', error);
      throw new Error('Erro ao enviar mídia pelo WhatsApp');
    }
  },

  /**
   * Obtém as mensagens de um chat específico
   */
  async getMessages(instanceId: string, chatId: string, limit: number = 100): Promise<WahaMessage[]> {
    try {
      return await this.client.get<WahaMessage[]>(
        `/messages?session=${instanceId}&chatId=${chatId}&limit=${limit}`
      );
    } catch (error: any) {
      console.error('Erro ao obter mensagens:', error);
      throw new Error('Erro ao obter mensagens do WhatsApp');
    }
  },

  /**
   * Obtém todos os chats
   */
  async getChats(instanceId: string): Promise<WahaChat[]> {
    try {
      return await this.client.get<WahaChat[]>(
        `/chats?session=${instanceId}`
      );
    } catch (error: any) {
      console.error('Erro ao obter chats:', error);
      throw new Error('Erro ao obter chats do WhatsApp');
    }
  },

  // ================================================
  // WEBHOOK CONFIGURATION
  // ================================================

  /**
   * Configura webhook para receber mensagens em tempo real
   */
  async setupWebhook(
    instanceId: string,
    webhookUrl: string,
    events?: string[]
  ): Promise<void> {
    try {
      const config: WahaWebhookConfig = {
        url: webhookUrl,
        events: events || [
          'message',
          'message.any',
          'state.change',
          'group.join',
          'group.leave',
        ],
      };

      await this.client.put(
        `/sessions/${instanceId}/webhook`,
        config
      );
    } catch (error: any) {
      console.error('Erro ao configurar webhook:', error);
      throw new Error('Erro ao configurar webhook');
    }
  },

  /**
   * Remove a configuração de webhook
   */
  async removeWebhook(instanceId: string): Promise<void> {
    try {
      await this.client.delete(`/sessions/${instanceId}/webhook`);
    } catch (error: any) {
      console.error('Erro ao remover webhook:', error);
      throw new Error('Erro ao remover webhook');
    }
  },

  // ================================================
  // DATABASE SYNC METHODS
  // ================================================

  /**
   * Sincroniza um chat do WAHA com uma conversa no banco de dados
   * Cria uma nova conversa ou atualiza uma existente
   */
  async syncConversation(
    instanceId: string,
    waChat: WahaChat,
    contactId?: string,
    companyId?: string
  ): Promise<ChatConversation> {
    try {
      // Verifica se já existe uma conversa para este chat
      const { data: existingConversations } = await supabase
        .from('chat_conversations')
        .select('*')
        .eq('channel', 'whatsapp')
        .eq('external_id', waChat.id)
        .limit(1);

      const existingConversation = existingConversations?.[0];

      // Determina o nome do contato
      const contactName = waChat.name || this.parsePhoneFromChatId(waChat.id);

      // Se existe, atualiza
      if (existingConversation) {
        const { data, error } = await supabase
          .from('chat_conversations')
          .update({
            contact_name: contactName,
            updated_at: new Date(waChat.timestamp).toISOString(),
          })
          .eq('id', existingConversation.id)
          .select()
          .single();

        if (error) throw error;
        return data;
      }

      // Se nao existe, cria nova conversa
      const conversationData: Omit<ChatConversationInsert, 'organization_id'> = {
        channel: 'whatsapp',
        channel_identifier: waChat.id,
        title: waChat.isGroup ? `Grupo: ${contactName}` : `WhatsApp: ${contactName}`,
        status: 'open',
        priority: 'medium',
        contact_id: contactId || null,
        company_id: companyId || null,
        waha_instance_id: instanceId,
      };

      const { data, error } = await supabase
        .from('chat_conversations')
        .insert([conversationData])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Erro ao sincronizar conversa:', error);
      throw new Error('Erro ao sincronizar conversa');
    }
  },

  /**
   * Sincroniza uma mensagem do WAHA com o banco de dados
   */
  async syncMessage(
    instanceId: string,
    waMessage: WahaMessage,
    conversationId: string,
    senderId?: string
  ): Promise<ChatMessage> {
    try {
      // Verifica se a mensagem já existe
      const { data: existingMessages } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('external_id', waMessage.id)
        .limit(1);

      if (existingMessages && existingMessages.length > 0) {
        return existingMessages[0];
      }

      // Parse da mensagem WAHA
      const parsedMessage = this.parseWahaMessage(waMessage);

      // Cria nova mensagem
      const messageData: Omit<ChatMessageInsert, 'organization_id'> = {
        conversation_id: conversationId,
        whatsapp_message_id: waMessage.id,
        content: parsedMessage.content,
        sender_id: senderId || null,
        sender_type: waMessage.fromMe ? 'user' : 'contact',
        content_type: parsedMessage.contentType,
        attachments: parsedMessage.attachments,
        quoted_message_id: parsedMessage.quotedMessageId,
        is_read: waMessage.fromMe,
      };

      const { data, error } = await supabase
        .from('chat_messages')
        .insert([messageData])
        .select()
        .single();

      if (error) throw error;

      // Atualiza a conversa
      await supabase
        .from('chat_conversations')
        .update({
          updated_at: new Date(waMessage.timestamp).toISOString(),
          unread_count: waMessage.fromMe ? 0 : supabase.rpc('increment', { x: 1 }),
        })
        .eq('id', conversationId);

      return data;
    } catch (error: any) {
      console.error('Erro ao sincronizar mensagem:', error);
      throw new Error('Erro ao sincronizar mensagem');
    }
  },

  /**
   * Sincroniza todos os chats de uma instância
   */
  async syncAllChats(instanceId: string): Promise<void> {
    try {
      const chats = await this.getChats(instanceId);

      for (const chat of chats) {
        await this.syncConversation(instanceId, chat);
      }
    } catch (error: any) {
      console.error('Erro ao sincronizar todos os chats:', error);
      throw new Error('Erro ao sincronizar chats');
    }
  },

  /**
   * Sincroniza as mensagens de um chat específico
   */
  async syncChatMessages(
    instanceId: string,
    chatId: string,
    conversationId: string,
    limit: number = 100
  ): Promise<void> {
    try {
      const messages = await this.getMessages(instanceId, chatId, limit);

      for (const message of messages) {
        await this.syncMessage(instanceId, message, conversationId);
      }
    } catch (error: any) {
      console.error('Erro ao sincronizar mensagens do chat:', error);
      throw new Error('Erro ao sincronizar mensagens do chat');
    }
  },

  // ================================================
  // HELPER METHODS
  // ================================================

  /**
   * Formata número de telefone para o formato do WhatsApp
   * Exemplo: 5511999999999@c.us
   */
  formatPhoneNumber(phone: string): string {
    // Remove caracteres não numéricos
    let cleaned = phone.replace(/\D/g, '');

    // Se já tem o sufixo @c.us ou @g.us, retorna
    if (phone.includes('@c.us') || phone.includes('@g.us')) {
      return phone;
    }

    // Adiciona código do país se não tiver
    if (cleaned.length === 11 && !cleaned.startsWith('55')) {
      cleaned = '55' + cleaned;
    }

    // Adiciona sufixo de chat individual
    return `${cleaned}@c.us`;
  },

  /**
   * Extrai o número de telefone do chatId do WhatsApp
   */
  parsePhoneFromChatId(chatId: string): string {
    return chatId.replace('@c.us', '').replace('@g.us', '');
  },

  /**
   * Parseia uma mensagem do WAHA para o formato do banco de dados
   */
  parseWahaMessage(waMessage: WahaMessage): {
    content: string;
    contentType: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location';
    attachments: any | null;
    quotedMessageId: string | null;
  } {
    let contentType: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' = 'text';
    let attachments = null;

    // Determina o tipo de conteúdo
    if (waMessage.type) {
      switch (waMessage.type) {
        case 'image':
          contentType = 'image';
          break;
        case 'video':
          contentType = 'video';
          break;
        case 'audio':
          contentType = 'audio';
          break;
        case 'document':
          contentType = 'file';
          break;
        case 'location':
          contentType = 'location';
          break;
        default:
          contentType = 'text';
      }
    } else if (waMessage.hasMedia) {
      contentType = 'file';
    }

    // Cria objeto de anexo se houver mídia
    if (waMessage.hasMedia && waMessage.mediaUrl) {
      attachments = [
        {
          type: contentType,
          url: waMessage.mediaUrl,
          caption: waMessage.caption,
        },
      ];
    }

    // Busca ID da mensagem citada
    const quotedMessageId = waMessage.quotedMsg?.id || null;

    return {
      content: waMessage.body || waMessage.caption || '',
      contentType,
      attachments,
      quotedMessageId,
    };
  },

  /**
   * Valida se um instanceId é válido
   */
  async isValidInstance(instanceId: string): Promise<boolean> {
    try {
      await this.getInstanceStatus(instanceId);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Verifica a conectividade com a API do WAHA
   */
  async checkConnection(): Promise<boolean> {
    try {
      await this.listInstances();
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Obtém informações sobre a configuração do WAHA
   */
  getConfig(): {
    apiUrl: string;
    hasApiKey: boolean;
    isConfigured: boolean;
  } {
    return {
      apiUrl: WAHA_API_URL,
      hasApiKey: !!WAHA_API_KEY,
      isConfigured: true, // Sempre configurado via proxy /api/waha
    };
  },
};

// =====================================================
// WEBHOOK HANDLERS
// =====================================================

/**
 * Handler para processar webhooks do WAHA
 * Use em uma API route: /api/waha/webhook
 */
export async function handleWahaWebhook(payload: any): Promise<void> {
  try {
    const { event, session, data } = payload;

    // Processa diferentes tipos de eventos
    switch (event) {
      case 'message':
      case 'message.any':
        await handleNewMessage(session, data);
        break;

      case 'state.change':
        await handleStateChange(session, data);
        break;

      case 'group.join':
      case 'group.leave':
        await handleGroupEvent(session, data);
        break;

      default:
        console.log(`Evento não tratado: ${event}`);
    }
  } catch (error) {
    console.error('Erro ao processar webhook do WAHA:', error);
    throw error;
  }
}

/**
 * Processa nova mensagem recebida via webhook
 */
async function handleNewMessage(instanceId: string, message: WahaMessage): Promise<void> {
  try {
    // Busca ou cria a conversa
    const chat: WahaChat = {
      id: message.chatId,
      name: message.from,
      isGroup: message.chatId.includes('@g.us'),
      timestamp: message.timestamp,
    };

    const conversation = await wahaApi.syncConversation(instanceId, chat);

    // Sincroniza a mensagem
    await wahaApi.syncMessage(instanceId, message, conversation.id);
  } catch (error) {
    console.error('Erro ao processar nova mensagem:', error);
  }
}

/**
 * Processa mudança de estado da instância
 */
async function handleStateChange(instanceId: string, data: any): Promise<void> {
  console.log(`Estado da instância ${instanceId} mudou para:`, data.state);
  // Implementar lógica de notificação ou atualização de status
}

/**
 * Processa eventos de grupo
 */
async function handleGroupEvent(instanceId: string, data: any): Promise<void> {
  console.log(`Evento de grupo na instância ${instanceId}:`, data);
  // Implementar lógica para eventos de grupo
}

// =====================================================
// EXPORT DEFAULT
// =====================================================

export default wahaApi;
