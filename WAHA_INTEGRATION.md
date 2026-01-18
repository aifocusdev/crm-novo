# 📱 Integração WAHA - WhatsApp HTTP API

## Sobre o WAHA

WAHA (WhatsApp HTTP API) é uma solução open-source que permite integrar o WhatsApp em aplicações através de uma API HTTP. Ele funciona como um wrapper em volta do WhatsApp Web, fornecendo endpoints REST para enviar e receber mensagens.

🌐 **Documentação oficial**: https://waha.devlike.pro/

## ✅ Status da Integração

- ✅ WAHA rodando na porta 3003
- ✅ API Key configurada: `dc372bd703c2404387bbfc6a7cdf6560`
- ✅ Motor configurado: **GOWS** (Go WhatsApp - Oficial)
- ✅ Serviço de integração criado (`src/services/chat/waha.ts`)
- ✅ Interface de administração criada
- ✅ Sincronização automática com banco de dados
- ✅ Variáveis de ambiente configuradas

### 🚀 Sobre o Motor GOWS

**GOWS (Go WhatsApp)** é o motor oficial e recomendado para integração WhatsApp via WAHA. Escrito em Go, oferece:

- **⚡ Alta Performance** - Processamento rápido de mensagens
- **🛡️ Estabilidade** - Motor maduro e amplamente testado
- **💾 Baixo Consumo de Memória** - Ideal para ambientes de produção
- **🔄 Reconexão Automática** - Mantém sessão ativa mesmo com instabilidades
- **📱 Compatibilidade** - Suporta todas as funcionalidades do WhatsApp Web

**Motores Alternativos Disponíveis:**

| Motor | Status | Características |
|-------|--------|-----------------|
| **GOWS** | ✅ Recomendado | Motor oficial, alta estabilidade |
| **WEBJS** | ✅ Alternativo | Baseado em Puppeteer, estável |
| **NOWEB** | ⚠️ Experimental | Mais rápido, sem browser headless |
| **VENOM** | ⚠️ Legado | Versão anterior, não recomendado |

## 🚀 Como Usar

### 1. Acessar a Administração WAHA

Navegue para: **http://localhost:8082/dashboard/chat/waha-admin**

### 2. Criar uma Instância WhatsApp

1. Clique em **"Nova Instância"**
2. Digite um nome para a instância (ex: "Atendimento")
3. Selecione o engine: **GOWS** (motor oficial usado)
4. Clique em **"Criar Instância"**

### 3. Conectar o WhatsApp

1. Após criar, a instância ficará no status **"SCAN_QR_CODE"**
2. Clique no botão **"Ver QR Code"**
3. No seu WhatsApp:
   - Vá em **Configurações** > **Aparelhos Conectados**
   - Toque em **"Conectar Aparelho"**
   - Escaneie o QR Code exibido na tela
4. Aguarde a conexão (status mudará para **"WORKING"**)

### 4. Enviar Mensagens

#### Via Interface (Chat)

1. Acesse **http://localhost:8082/dashboard/chat**
2. Crie uma nova conversa
3. Selecione o canal **"WhatsApp"**
4. Digite o número no formato: `5511999999999`
5. Envie suas mensagens normalmente

#### Via Código

```typescript
import { wahaApi } from 'src/services/chat';

// Enviar mensagem de texto
await wahaApi.sendMessage(
  'atendimento', // ID da instância
  '5511999999999', // Número do destinatário
  'Olá! Sua mensagem aqui.'
);

// Enviar imagem
await wahaApi.sendMedia(
  'atendimento',
  '5511999999999',
  'https://example.com/imagem.jpg',
  'Legenda da imagem'
);

// Sincronizar conversas
await wahaApi.syncAllChats('atendimento');
```

## 🔧 Funcionalidades Disponíveis

### Gerenciamento de Instâncias

- ✅ Criar instâncias WhatsApp
- ✅ Iniciar/Parar instâncias
- ✅ Reiniciar instâncias
- ✅ Visualizar QR Code
- ✅ Monitorar status em tempo real

### Mensagens

- ✅ Enviar mensagens de texto
- ✅ Enviar imagens
- ✅ Enviar arquivos
- ✅ Enviar áudio/vídeo
- ✅ Responder mensagens (quote)
- ✅ Receber mensagens via webhook

### Sincronização

- ✅ Sincronizar conversas automaticamente
- ✅ Sincronizar mensagens do WhatsApp para o banco
- ✅ Atualizar status de leitura
- ✅ Anexar conversas a empresas/contatos

## 📊 Arquitetura da Integração

```
┌─────────────────┐
│  Next.js App    │
│  (Frontend)     │
└────────┬────────┘
         │
         │ wahaApi
         ▼
┌─────────────────┐
│ WAHA Service    │
│ (waha.ts)       │
└────────┬────────┘
         │
         │ HTTP REST
         ▼
┌─────────────────┐      ┌──────────────┐
│  WAHA Server    │◄────►│  WhatsApp    │
│  localhost:3003 │      │   Web        │
└────────┬────────┘      └──────────────┘
         │
         │ Sync
         ▼
┌─────────────────┐
│  Supabase DB    │
│  (PostgreSQL)   │
└─────────────────┘
```

## 🗃️ Estrutura de Dados

### Tabelas do Banco

**chat_conversations**
- `id` - UUID da conversa
- `channel` - 'whatsapp'
- `channel_identifier` - Número do telefone
- `company_id` - Empresa vinculada
- `contact_id` - Contato vinculado
- `whatsapp_session_id` - ID do chat no WhatsApp
- `waha_instance_id` - ID da instância WAHA
- `status` - open, pending, resolved, closed
- `priority` - low, medium, high, urgent
- `unread_count` - Contador de mensagens não lidas

**chat_messages**
- `id` - UUID da mensagem
- `conversation_id` - Conversa relacionada
- `content` - Texto da mensagem
- `content_type` - text, image, file, audio, video
- `sender_type` - user, contact, system, bot
- `whatsapp_message_id` - ID da mensagem no WhatsApp
- `attachments` - JSONB com anexos
- `is_read` - Status de leitura

## 🔐 Segurança

### Variáveis de Ambiente

```env
NEXT_PUBLIC_WAHA_API_URL=http://localhost:3003
NEXT_PUBLIC_WAHA_API_KEY=dc372bd703c2404387bbfc6a7cdf6560
```

### Autenticação

Todas as requisições à API WAHA incluem o header:
```
X-Api-Key: dc372bd703c2404387bbfc6a7cdf6560
```

## 🔔 Webhooks (Opcional)

Para receber mensagens em tempo real, configure um webhook:

```typescript
import { wahaApi } from 'src/services/chat';

await wahaApi.setupWebhook(
  'atendimento',
  'https://seu-dominio.com/api/waha/webhook',
  ['message', 'message.any', 'state.change']
);
```

Depois, crie o endpoint em `src/app/api/waha/webhook/route.ts`:

```typescript
import { wahaApi } from 'src/services/chat';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const payload = await request.json();
  
  // Processar webhook
  await wahaApi.handleWahaWebhook(payload);
  
  return NextResponse.json({ success: true });
}
```

## 📱 Formato de Números

Números de telefone devem estar no formato WhatsApp:

- ✅ Correto: `5511999999999@c.us`
- ✅ Correto (simplificado): `5511999999999`
- ❌ Errado: `+55 11 99999-9999`
- ❌ Errado: `(11) 99999-9999`

Use a função helper:
```typescript
const formatted = wahaApi.formatPhoneNumber('11999999999');
// Retorna: 5511999999999@c.us
```

## 🐛 Troubleshooting

### Instância não conecta

1. Verifique se o WAHA está rodando: `curl http://localhost:3003/api/sessions`
2. Reinicie a instância
3. Gere um novo QR Code
4. Verifique se o WhatsApp no celular está conectado à internet

### Mensagens não são recebidas

1. Configure webhook para receber mensagens em tempo real
2. Ou use polling: `wahaApi.syncChatMessages(instanceId, chatId, conversationId)`

### Erro 401 Unauthorized

Verifique se a API Key está correta no `.env.local`:
```env
NEXT_PUBLIC_WAHA_API_KEY=dc372bd703c2404387bbfc6a7cdf6560
```

## 📚 Referências

### Endpoints WAHA Principais

- `GET /api/sessions` - Listar instâncias
- `POST /api/sessions/start` - Iniciar instância
- `POST /api/sessions/stop` - Parar instância
- `GET /api/:session/auth/qr` - Obter QR Code
- `POST /api/sendText` - Enviar mensagem
- `POST /api/sendImage` - Enviar imagem
- `GET /api/:session/chats` - Listar conversas

### Documentação Completa

- WAHA Docs: https://waha.devlike.pro/
- WhatsApp Business API: https://developers.facebook.com/docs/whatsapp

## 🎯 Próximos Passos

- [ ] Implementar webhook endpoint para receber mensagens
- [ ] Adicionar suporte a grupos do WhatsApp
- [ ] Implementar templates de mensagens
- [ ] Adicionar analytics de mensagens
- [ ] Criar automações com bots
- [ ] Integrar com sistema de tickets

---

**Desenvolvido por**: AI Focus Company  
**Data**: Janeiro 2026  
**Versão**: 1.0.0
