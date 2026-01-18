-- =====================================================
-- VINCULAR ÚLTIMO USUÁRIO À ORGANIZAÇÃO AI FOCUS
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- Link: https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/sql/new

-- =====================================================
-- 1. VER TODOS OS USUÁRIOS SEM ORGANIZAÇÃO
-- =====================================================

SELECT
  u.id,
  u.email,
  u.created_at,
  u.last_sign_in_at,
  u.raw_user_meta_data->>'full_name' as name
FROM auth.users u
LEFT JOIN organization_members om ON om.user_id = u.id
WHERE om.id IS NULL
ORDER BY u.created_at DESC;

-- =====================================================
-- 2. VINCULAR O ÚLTIMO USUÁRIO CRIADO (MAIS RECENTE)
-- =====================================================

-- Este script vincula automaticamente o usuário mais recente que não tem organização

INSERT INTO organization_members (
  organization_id,
  user_id,
  role,
  is_active,
  joined_at
)
SELECT
  '00000000-0000-0000-0000-000000000001' as organization_id, -- AI Focus Company
  u.id as user_id,
  'owner' as role, -- Role com acesso total
  true as is_active,
  NOW() as joined_at
FROM auth.users u
LEFT JOIN organization_members om ON om.user_id = u.id
WHERE om.id IS NULL -- Apenas usuários sem organização
ORDER BY u.created_at DESC
LIMIT 1
ON CONFLICT (organization_id, user_id) DO NOTHING;

-- =====================================================
-- 3. VERIFICAR SE FUNCIONOU
-- =====================================================

SELECT
  u.email,
  u.raw_user_meta_data->>'full_name' as name,
  o.name as organization_name,
  om.role,
  om.is_active,
  om.joined_at
FROM auth.users u
JOIN organization_members om ON om.user_id = u.id
JOIN organizations o ON o.id = om.organization_id
ORDER BY om.joined_at DESC
LIMIT 5;

-- =====================================================
-- RESULTADO ESPERADO:
-- =====================================================
-- Você deve ver o email do usuário do Google vinculado
-- à organização "AI Focus Company" com role "owner"
-- =====================================================
