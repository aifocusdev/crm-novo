# 🔐 Configurar Login com Google - AI FOCUS COMPANY CRM

## ✅ Status: Código Pronto!

O código para login com Google já está implementado. Agora você só precisa habilitar no Supabase Dashboard.

---

## 📝 Passo a Passo Completo

### **1. Acessar o Supabase Dashboard**

Abra este link:
```
https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/auth/providers
```

Ou manualmente:
1. Acesse: https://supabase.com/dashboard
2. Selecione o projeto: `hptcvqahamiurmawbmup`
3. No menu lateral, vá em **Authentication**
4. Clique em **Providers**

---

### **2. Habilitar Google Provider**

1. Na lista de providers, procure por **Google**
2. Clique em **Google** para expandir
3. Você verá duas opções:

#### **Opção A: Usar Credenciais do Supabase (Mais Rápido)** ⚡

Marque: **"Use Supabase's OAuth provider"**

✅ **Vantagens:**
- Configuração instantânea
- Não precisa criar projeto no Google Cloud
- Perfeito para desenvolvimento

❌ **Limitações:**
- Logo e nome serão "Supabase"
- Não recomendado para produção

#### **Opção B: Usar Suas Próprias Credenciais (Recomendado para Produção)** 🏢

Desmarque: **"Use Supabase's OAuth provider"**

Você precisará fornecer:
- **Client ID**
- **Client Secret**

Veja a seção 3 abaixo para criar essas credenciais.

---

### **3. Criar Credenciais Google (Opcional - apenas para Opção B)**

Se você escolheu a Opção B, siga estes passos:

#### **3.1. Acessar Google Cloud Console**

1. Acesse: https://console.cloud.google.com
2. Crie um novo projeto ou selecione um existente
3. Nome sugerido: **AI Focus Company CRM**

#### **3.2. Habilitar Google+ API**

1. No menu lateral, vá em **APIs & Services** → **Library**
2. Busque por **Google+ API**
3. Clique em **Enable**

#### **3.3. Criar Credenciais OAuth**

1. No menu lateral, vá em **APIs & Services** → **Credentials**
2. Clique em **Create Credentials** → **OAuth client ID**
3. Se solicitado, configure a **OAuth consent screen**:
   - User Type: **External**
   - App name: **AI Focus Company CRM**
   - User support email: seu-email@exemplo.com
   - Developer contact: seu-email@exemplo.com
   - Clique em **Save and Continue**

4. De volta em **Create OAuth client ID**:
   - Application type: **Web application**
   - Name: **AI Focus CRM - Supabase**

5. Em **Authorized redirect URIs**, adicione:
   ```
   https://hptcvqahamiurmawbmup.supabase.co/auth/v1/callback
   ```

6. Clique em **Create**

7. **Copie o Client ID e Client Secret** que aparecerem

#### **3.4. Configurar no Supabase**

1. Volte para o Supabase Dashboard (link do passo 1)
2. Cole o **Client ID** no campo correspondente
3. Cole o **Client Secret** no campo correspondente
4. Clique em **Save**

---

### **4. Testar o Login**

1. Acesse: http://localhost:8082/auth/supabase/sign-in
2. Você verá o botão: **"Continue with Google"**
3. Clique no botão
4. Escolha sua conta Google
5. Autorize o acesso
6. Você será redirecionado para o dashboard!

---

## 🎯 Configuração Automática de Organização

Quando um usuário fizer login pela primeira vez com Google, ele **NÃO** estará vinculado a nenhuma organização.

Você tem 2 opções:

### **Opção 1: Vincular Manualmente (Para Testes)**

Após o primeiro login com Google:

1. Vá para o Supabase Dashboard → Authentication → Users
2. Copie o UUID do novo usuário
3. Execute no SQL Editor:

```sql
INSERT INTO organization_members (
  organization_id,
  user_id,
  role,
  is_active,
  joined_at
)
VALUES (
  '00000000-0000-0000-0000-000000000001', -- AI Focus Company
  'COLE_O_UUID_DO_USUARIO_AQUI',
  'owner',
  true,
  NOW()
);
```

### **Opção 2: Criar Automaticamente (Recomendado)** 🚀

Podemos criar um **Database Trigger** que cria automaticamente uma organização quando um novo usuário se cadastra.

Quer que eu crie esse trigger para você?

---

## 📱 Botão de Login Implementado

O código já está pronto! A página de login agora tem:

1. ✅ **Botão "Continue with Google"** (com ícone do Google)
2. ✅ Divisor visual "OR"
3. ✅ Formulário tradicional (email + senha)

**Arquivo modificado:**
- `src/auth/view/supabase/supabase-sign-in-view.tsx`
- `src/auth/context/supabase/action.tsx`

---

## 🎨 Visual do Botão

```
┌────────────────────────────────────────┐
│  [G] Continue with Google              │ ← Botão azul com ícone
├────────────────────────────────────────┤
│               OR                       │
├────────────────────────────────────────┤
│  Email: [________________]             │
│  Password: [____________]              │
│  [Sign in]                             │
└────────────────────────────────────────┘
```

---

## ⚡ Quick Setup (1 Minuto)

**Se você só quer testar rapidamente:**

1. Acesse: https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/auth/providers
2. Clique em **Google**
3. Marque: **"Use Supabase's OAuth provider"**
4. Clique em **Save**
5. Pronto! 🎉

Agora acesse: http://localhost:8082/auth/supabase/sign-in

---

## 🔍 Troubleshooting

### Erro: "OAuth provider not configured"
**Solução:** Certifique-se de que você habilitou o Google provider no Supabase Dashboard.

### Erro: "Redirect URI mismatch"
**Solução:** Verifique se a Redirect URI no Google Cloud Console está correta:
```
https://hptcvqahamiurmawbmup.supabase.co/auth/v1/callback
```

### Usuário faz login mas não vê dados
**Solução:** O usuário não está vinculado a nenhuma organização. Use a Opção 1 ou 2 acima.

---

## 📞 Próximos Passos

Depois de habilitar o Google OAuth:

1. ✅ Testar login com Google
2. ✅ Vincular usuário à organização
3. ⏳ Implementar criação automática de organização
4. ⏳ Adicionar outros providers (GitHub, Facebook)

---

**Tudo pronto!** 🚀

Agora é só habilitar no Supabase Dashboard e testar!
