-- =====================================================
-- CRIAR USUÁRIO ADMIN - AI FOCUS COMPANY
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- IMPORTANTE: Este script deve ser executado no Supabase Dashboard
-- Link: https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/sql/new

-- =====================================================
-- 1. CRIAR USUÁRIO NA TABELA auth.users
-- =====================================================

-- Inserir usuário diretamente na tabela auth.users
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  invited_at,
  confirmation_token,
  confirmation_sent_at,
  recovery_token,
  recovery_sent_at,
  email_change_token_new,
  email_change,
  email_change_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  created_at,
  updated_at,
  phone,
  phone_confirmed_at,
  phone_change,
  phone_change_token,
  phone_change_sent_at,
  email_change_token_current,
  email_change_confirm_status,
  banned_until,
  reauthentication_token,
  reauthentication_sent_at
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(), -- Gera um UUID único para o usuário
  'authenticated',
  'authenticated',
  'admin@aifocus.com', -- ⚠️ ALTERE SE QUISER OUTRO EMAIL
  crypt('Admin123!', gen_salt('bf')), -- ⚠️ SENHA: Admin123!
  NOW(), -- Email já confirmado
  NULL,
  '',
  NULL,
  '',
  NULL,
  '',
  '',
  NULL,
  NULL,
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Admin AI Focus"}',
  FALSE,
  NOW(),
  NOW(),
  NULL,
  NULL,
  '',
  '',
  NULL,
  '',
  0,
  NULL,
  '',
  NULL
)
RETURNING id, email;

-- =====================================================
-- 2. ADICIONAR USUÁRIO À ORGANIZAÇÃO
-- =====================================================

-- ATENÇÃO: Copie o ID retornado acima e cole abaixo substituindo USER_ID_AQUI

-- Exemplo: Se o ID retornado foi 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
-- Substitua 'USER_ID_AQUI' por 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'

/*
INSERT INTO organization_members (
  organization_id,
  user_id,
  role,
  is_active,
  joined_at
)
VALUES (
  '00000000-0000-0000-0000-000000000001', -- AI Focus Company
  'USER_ID_AQUI', -- ⚠️ COLE O ID RETORNADO ACIMA
  'owner',
  true,
  NOW()
);
*/

-- =====================================================
-- 3. VERIFICAR SE FOI CRIADO
-- =====================================================

SELECT
  u.id,
  u.email,
  u.email_confirmed_at,
  u.created_at
FROM auth.users u
WHERE u.email = 'admin@aifocus.com';

-- =====================================================
-- CREDENCIAIS DE LOGIN:
-- =====================================================
-- Email: admin@aifocus.com
-- Senha: Admin123!
-- =====================================================
