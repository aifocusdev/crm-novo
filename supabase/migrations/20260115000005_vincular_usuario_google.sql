-- =====================================================
-- VINCULAR USUÁRIO GOOGLE À ORGANIZAÇÃO
-- Email: aifocusdev@gmail.com
-- =====================================================

-- Vincular o usuário do Google à organização AI Focus Company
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
  'owner' as role, -- Acesso total como owner
  true as is_active,
  NOW() as joined_at
FROM auth.users u
WHERE u.email = 'aifocusdev@gmail.com'
ON CONFLICT (organization_id, user_id) DO NOTHING;

-- Verificar se funcionou
SELECT
  u.email,
  u.raw_user_meta_data->>'full_name' as name,
  o.name as organization_name,
  om.role,
  om.is_active
FROM auth.users u
JOIN organization_members om ON om.user_id = u.id
JOIN organizations o ON o.id = om.organization_id
WHERE u.email = 'aifocusdev@gmail.com';
