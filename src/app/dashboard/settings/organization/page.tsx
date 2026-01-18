'use client';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { supabase } from 'src/lib/supabase';
import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

interface Organization {
  id: string;
  name: string;
  slug?: string;
  logo?: string;
  plan?: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export default function OrganizationSettingsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [membership, setMembership] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    website: '',
    email: '',
    phone: '',
    address: '',
  });

  const fetchOrganization = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push(paths.auth.supabase.signIn);
        return;
      }

      const { data: member, error: memberError } = await supabase
        .from('organization_members')
        .select(`
          *,
          organizations:organization_id (*)
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (memberError || !member?.organizations) {
        setOrganization(null);
        return;
      }

      setMembership(member);
      setOrganization(member.organizations as Organization);
      setFormData({
        name: member.organizations.name || '',
        slug: member.organizations.slug || '',
        description: member.organizations.description || '',
        website: member.organizations.website || '',
        email: member.organizations.email || '',
        phone: member.organizations.phone || '',
        address: member.organizations.address || '',
      });
    } catch (error) {
      console.error('Erro ao carregar organizacao:', error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrganization();
  }, [fetchOrganization]);

  const handleChange = (field: keyof typeof formData) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleCreateOrganization = async () => {
    if (!formData.name.trim()) {
      toast.error('O nome da organizacao e obrigatorio');
      return;
    }

    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error('Usuario nao autenticado');

      // Gerar slug
      const slug = formData.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      // Criar organizacao
      const { data: org, error: orgError } = await supabase
        .from('organizations')
        .insert({
          name: formData.name,
          slug,
          description: formData.description,
          website: formData.website,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          created_by: user.id,
        })
        .select()
        .single();

      if (orgError) throw orgError;

      // Adicionar usuario como owner
      const { error: memberError } = await supabase
        .from('organization_members')
        .insert({
          organization_id: org.id,
          user_id: user.id,
          role: 'owner',
          is_active: true,
          joined_at: new Date().toISOString(),
        });

      if (memberError) throw memberError;

      toast.success('Organizacao criada com sucesso!');
      window.location.reload();
    } catch (error) {
      console.error('Erro ao criar organizacao:', error);
      toast.error('Erro ao criar organizacao');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateOrganization = async () => {
    if (!organization) return;

    if (!formData.name.trim()) {
      toast.error('O nome da organizacao e obrigatorio');
      return;
    }

    try {
      setSaving(true);

      const { error } = await supabase
        .from('organizations')
        .update({
          name: formData.name,
          description: formData.description,
          website: formData.website,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          updated_at: new Date().toISOString(),
        })
        .eq('id', organization.id);

      if (error) {
        console.error('Supabase error:', error.message, error.code, error.details);
        throw error;
      }

      toast.success('Organizacao atualizada com sucesso!');
      fetchOrganization();
    } catch (error: any) {
      console.error('Erro ao atualizar organizacao:', error?.message || error);
      toast.error(error?.message || 'Erro ao atualizar organizacao');
    } finally {
      setSaving(false);
    }
  };

  const canEdit = membership?.role === 'owner' || membership?.role === 'admin';

  if (loading) {
    return (
      <DashboardContent>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </DashboardContent>
    );
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Configuracoes da Organizacao"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Configuracoes' },
          { name: 'Organizacao' },
        ]}
        sx={{ mb: 3 }}
      />

      {!organization ? (
        // Create Organization
        <Card sx={{ maxWidth: 600, mx: 'auto' }}>
          <CardHeader
            title="Criar Organizacao"
            subheader="Voce ainda nao faz parte de nenhuma organizacao. Crie uma para comecar."
          />
          <CardContent>
            <Stack spacing={3}>
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Iconify
                  icon="solar:inbox-bold"
                  width={80}
                  sx={{ color: 'text.disabled', mb: 2 }}
                />
              </Box>

              <TextField
                fullWidth
                label="Nome da Organizacao"
                value={formData.name}
                onChange={handleChange('name')}
                placeholder="Minha Empresa"
                required
              />

              <TextField
                fullWidth
                label="Descricao"
                value={formData.description}
                onChange={handleChange('description')}
                placeholder="Uma breve descricao da sua organizacao"
                multiline
                rows={2}
              />

              <TextField
                fullWidth
                label="Email de Contato"
                value={formData.email}
                onChange={handleChange('email')}
                placeholder="contato@empresa.com"
                type="email"
              />

              <TextField
                fullWidth
                label="Telefone"
                value={formData.phone}
                onChange={handleChange('phone')}
                placeholder="(11) 99999-9999"
              />

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleCreateOrganization}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={20} /> : <Iconify icon="mingcute:add-line" />}
              >
                {saving ? 'Criando...' : 'Criar Organizacao'}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        // Edit Organization
        <Grid container spacing={3}>
          {/* Sidebar */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 5 }}>
                {organization.logo ? (
                  <Box
                    component="img"
                    src={organization.logo}
                    sx={{
                      width: 100,
                      height: 100,
                      borderRadius: 2,
                      objectFit: 'cover',
                      mx: 'auto',
                    }}
                  />
                ) : (
                  <Avatar
                    sx={{
                      width: 100,
                      height: 100,
                      fontSize: 40,
                      bgcolor: 'primary.main',
                      mx: 'auto',
                    }}
                  >
                    {organization.name?.charAt(0)?.toUpperCase()}
                  </Avatar>
                )}

                <Typography variant="h6" sx={{ mt: 2 }}>
                  {organization.name}
                </Typography>

                {organization.slug && (
                  <Typography variant="body2" color="text.secondary">
                    @{organization.slug}
                  </Typography>
                )}

                <Box
                  sx={{
                    mt: 2,
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                    display: 'inline-block',
                    bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
                    color: 'info.main',
                  }}
                >
                  <Typography variant="caption" fontWeight={600}>
                    {organization.plan || 'Free'}
                  </Typography>
                </Box>

                {canEdit && (
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={<Iconify icon="solar:camera-add-bold" />}
                    sx={{ mt: 3 }}
                  >
                    Alterar Logo
                    <input type="file" accept="image/*" hidden />
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card sx={{ mt: 3 }}>
              <CardHeader title="Seu Papel" />
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">Papel</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {membership?.role === 'owner' && 'Proprietario'}
                      {membership?.role === 'admin' && 'Administrador'}
                      {membership?.role === 'member' && 'Membro'}
                      {membership?.role === 'viewer' && 'Visualizador'}
                    </Typography>
                  </Stack>

                  {!canEdit && (
                    <Typography variant="caption" color="text.secondary">
                      Apenas proprietarios e administradores podem editar as configuracoes da organizacao.
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Main Form */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={3}>
              <Card>
                <CardHeader title="Informacoes Basicas" />
                <CardContent>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Nome da Organizacao"
                        value={formData.name}
                        onChange={handleChange('name')}
                        disabled={!canEdit}
                        required
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Descricao"
                        value={formData.description}
                        onChange={handleChange('description')}
                        disabled={!canEdit}
                        multiline
                        rows={3}
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Website"
                        value={formData.website}
                        onChange={handleChange('website')}
                        disabled={!canEdit}
                        placeholder="https://sua-empresa.com"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Contato" />
                <CardContent>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Email"
                        value={formData.email}
                        onChange={handleChange('email')}
                        disabled={!canEdit}
                        type="email"
                      />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Telefone"
                        value={formData.phone}
                        onChange={handleChange('phone')}
                        disabled={!canEdit}
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label="Endereco"
                        value={formData.address}
                        onChange={handleChange('address')}
                        disabled={!canEdit}
                        multiline
                        rows={2}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {canEdit && (
                <Stack direction="row" justifyContent="flex-end" spacing={2}>
                  <Button variant="outlined" onClick={fetchOrganization}>
                    Cancelar
                  </Button>

                  <Button
                    variant="contained"
                    onClick={handleUpdateOrganization}
                    disabled={saving}
                    startIcon={saving ? <CircularProgress size={20} /> : <Iconify icon="solar:check-circle-bold" />}
                  >
                    {saving ? 'Salvando...' : 'Salvar Alteracoes'}
                  </Button>
                </Stack>
              )}
            </Stack>
          </Grid>
        </Grid>
      )}
    </DashboardContent>
  );
}
