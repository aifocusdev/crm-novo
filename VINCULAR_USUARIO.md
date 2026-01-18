# 🔗 Vincular Usuário Google à Organização

## Opção 1: Copiar e Colar o UUID Manualmente

### Passo 1: Pegar o UUID do Usuário

1. Acesse: https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/auth/users
2. Encontre o usuário que acabou de fazer login com Google
3. Clique no usuário para ver os detalhes
4. **Copie o UUID** (algo como: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)

### Passo 2: Executar SQL

1. Acesse o SQL Editor: https://supabase.com/dashboard/project/hptcvqahamiurmawbmup/sql/new
2. Cole este comando (substitua o UUID):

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
  'COLE_O_UUID_DO_USUARIO_AQUI', -- ⚠️ SUBSTITUA AQUI
  'owner', -- Role com acesso total
  true,
  NOW()
);
```

3. Clique em **Run**
4. Pronto! Faça logout e login novamente

---

## Opção 2: Vincular TODOS os Usuários Sem Organização

Se você quer vincular automaticamente TODOS os usuários que não têm organização:

```sql
-- Vincular todos os usuários sem organização à AI Focus Company
INSERT INTO organization_members (
  organization_id,
  user_id,
  role,
  is_active,
  joined_at
)
SELECT
  '00000000-0000-0000-0000-000000000001' as organization_id,
  u.id as user_id,
  'member' as role, -- Role padrão: member
  true as is_active,
  NOW() as joined_at
FROM auth.users u
LEFT JOIN organization_members om ON om.user_id = u.id
WHERE om.id IS NULL; -- Apenas usuários sem organização
```

---

## Opção 3: Ver Todos os Usuários e Escolher

Execute esta query para ver todos os usuários:

```sql
SELECT
  u.id,
  u.email,
  u.created_at,
  u.last_sign_in_at,
  CASE
    WHEN om.id IS NULL THEN 'SEM ORGANIZAÇÃO'
    ELSE 'JÁ TEM ORGANIZAÇÃO'
  END as status
FROM auth.users u
LEFT JOIN organization_members om ON om.user_id = u.id
ORDER BY u.created_at DESC;
```

Depois copie o ID do usuário que você quer vincular e use a Opção 1.

---

## ✅ Verificar se Funcionou

Execute esta query para confirmar:

```sql
SELECT
  u.email,
  o.name as organization_name,
  om.role,
  om.is_active
FROM auth.users u
JOIN organization_members om ON om.user_id = u.id
JOIN organizations o ON o.id = om.organization_id
WHERE u.email = 'SEU_EMAIL_GOOGLE@gmail.com'; -- Substitua pelo seu email
```

Se retornar uma linha, está vinculado! 🎉

---

## 🚨 Troubleshooting

**Erro: "duplicate key value violates unique constraint"**
- O usuário JÁ está vinculado a essa organização

**Query não retorna nada na verificação**
- Execute a query da Opção 3 para ver se o usuário existe
- Verifique se o UUID está correto

---

**Pronto! Depois de vincular, faça logout e login novamente para ver os dados!**
