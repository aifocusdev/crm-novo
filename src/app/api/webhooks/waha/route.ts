import type { NextRequest} from 'next/server';

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Usar service role para operações do webhook
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const DEFAULT_ORG_ID = 'temp-org-id';

// Tipos de eventos do WAHA
type WAHAEventType =
  | 'message'
  | 'message.any'
  | 'message.ack'
  | 'message.reaction'
  | 'session.status'
  | 'chat.archive'
  | 'group.join'
  | 'group.leave'
  | 'presence.update'
  | 'poll.vote'
  | 'poll.vote.failed'
  | 'label.upsert'
  | 'label.deleted'
  | 'label.chat.added'
  | 'label.chat.deleted'
  | 'call.received'
  | 'call.accepted'
  | 'call.rejected';

interface WAHAWebhookPayload {
  event: WAHAEventType;
  session: string;
  engine?: string;
  environment?: Record<string, any>;
  me?: {
    id: string;
    pushName: string;
  };
  payload: any;
}

// Handler para mensagens recebidas
async function handleMessage(payload: any, session: string) {
  const { id, from, to, body, timestamp, fromMe, hasMedia, type } = payload;

  // Determinar o chat ID (para mensagens enviadas, usar 'to', para recebidas usar 'from')
  const chatId = fromMe ? to : from;
  const contactName = payload._data?.notifyName || payload.pushName || chatId.split('@')[0];

  try {
    // 1. Verificar/criar conversa
    const { data: existingConv, error: convError } = await supabase
      .from('chat_conversations')
      .select('*')
      .eq('external_id', chatId)
      .eq('channel', 'whatsapp')
      .single();

    let conversation = existingConv;

    if (convError || !conversation) {
      // Criar nova conversa
      const { data: newConv, error: createError } = await supabase
        .from('chat_conversations')
        .insert({
          organization_id: DEFAULT_ORG_ID,
          channel: 'whatsapp',
          external_id: chatId,
          contact_name: contactName,
          contact_phone: chatId.split('@')[0],
          status: 'active',
          last_message_at: new Date(timestamp * 1000).toISOString(),
          metadata: {
            session,
            isGroup: chatId.includes('@g.us'),
          },
        })
        .select()
        .single();

      if (createError) {
        console.error('Erro ao criar conversa:', createError);
        return;
      }

      conversation = newConv;
    }

    // 2. Salvar mensagem
    const { error: msgError } = await supabase
      .from('chat_messages')
      .insert({
        organization_id: DEFAULT_ORG_ID,
        conversation_id: conversation.id,
        external_id: id,
        content: body || '',
        content_type: hasMedia ? type : 'text',
        sender_type: fromMe ? 'user' : 'contact',
        sender_id: fromMe ? null : chatId,
        sender_name: fromMe ? 'Você' : contactName,
        is_read: fromMe,
        metadata: {
          waha_id: id,
          timestamp,
          hasMedia,
          type,
        },
      });

    if (msgError) {
      console.error('Erro ao salvar mensagem:', msgError);
      return;
    }

    // 3. Atualizar última mensagem da conversa
    await supabase
      .from('chat_conversations')
      .update({
        last_message: body?.substring(0, 100) || '[Mídia]',
        last_message_at: new Date(timestamp * 1000).toISOString(),
        unread_count: fromMe ? 0 : (conversation.unread_count || 0) + 1,
      })
      .eq('id', conversation.id);

    console.log(`✅ Mensagem processada: ${id}`);
  } catch (error) {
    console.error('Erro ao processar mensagem:', error);
  }
}

// Handler para status de sessão
async function handleSessionStatus(payload: any, session: string) {
  const { status } = payload;

  console.log(`📱 Sessão ${session}: ${status}`);

  // Poderia salvar em uma tabela de status de instâncias
  // ou enviar notificação para o frontend via real-time
}

// Handler para ACK de mensagem (confirmação de entrega/leitura)
async function handleMessageAck(payload: any) {
  const { id, ack } = payload;

  // ack: 0 = erro, 1 = pendente, 2 = servidor, 3 = entregue, 4 = lido
  const ackStatus = ['error', 'pending', 'server', 'delivered', 'read'][ack] || 'unknown';

  try {
    await supabase
      .from('chat_messages')
      .update({
        metadata: supabase.rpc('jsonb_set_nested', {
          target: 'metadata',
          path: ['ack'],
          value: ackStatus,
        }),
      })
      .eq('external_id', id);

    console.log(`✅ ACK atualizado: ${id} -> ${ackStatus}`);
  } catch (error) {
    console.error('Erro ao atualizar ACK:', error);
  }
}

// Handler principal
export async function POST(request: NextRequest) {
  try {
    const body: WAHAWebhookPayload = await request.json();
    const { event, session, payload } = body;

    console.log(`🔔 Webhook WAHA: ${event} (sessão: ${session})`);

    switch (event) {
      case 'message':
      case 'message.any':
        await handleMessage(payload, session);
        break;

      case 'message.ack':
        await handleMessageAck(payload);
        break;

      case 'session.status':
        await handleSessionStatus(payload, session);
        break;

      case 'group.join':
      case 'group.leave':
        console.log(`👥 Evento de grupo: ${event}`, payload);
        break;

      case 'call.received':
        console.log(`📞 Chamada recebida:`, payload);
        break;

      default:
        console.log(`📨 Evento não tratado: ${event}`, payload);
    }

    return NextResponse.json({ success: true, event });
  } catch (error: any) {
    console.error('Erro no webhook WAHA:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// Health check
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'WAHA Webhook Handler',
    timestamp: new Date().toISOString(),
  });
}
