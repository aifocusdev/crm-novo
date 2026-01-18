'use client';

import type { UserProfile, UserProfileUpdate } from 'src/services/profile';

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
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { profileService } from 'src/services/profile';
import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

export function ProfileEditView() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Form fields
  const [formData, setFormData] = useState<UserProfileUpdate>({
    display_name: '',
    first_name: '',
    last_name: '',
    phone: '',
    bio: '',
    job_title: '',
    company: '',
    location: '',
    website: '',
    social_links: {
      linkedin: '',
      twitter: '',
      github: '',
      instagram: '',
    },
    timezone: 'America/Sao_Paulo',
    language: 'pt-BR',
  });

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const data = await profileService.getCurrentProfile();

      if (data) {
        setProfile(data);
        setFormData({
          display_name: data.display_name || '',
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          phone: data.phone || '',
          bio: data.bio || '',
          job_title: data.job_title || '',
          company: data.company || '',
          location: data.location || '',
          website: data.website || '',
          social_links: {
            linkedin: data.social_links?.linkedin || '',
            twitter: data.social_links?.twitter || '',
            github: data.social_links?.github || '',
            instagram: data.social_links?.instagram || '',
          },
          timezone: data.timezone || 'America/Sao_Paulo',
          language: data.language || 'pt-BR',
        });
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
      toast.error('Erro ao carregar perfil');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (field: keyof UserProfileUpdate) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSocialChange = (field: keyof NonNullable<UserProfileUpdate['social_links']>) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      social_links: {
        ...prev.social_links,
        [field]: event.target.value,
      },
    }));
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione uma imagem valida');
      return;
    }

    // Validar tamanho (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no maximo 5MB');
      return;
    }

    try {
      setUploadingAvatar(true);
      const url = await profileService.uploadAvatar(file);

      if (url) {
        setProfile((prev) => prev ? { ...prev, avatar_url: url } : prev);
        toast.success('Avatar atualizado com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast.error('Erro ao fazer upload do avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);

      // Limpar campos vazios do social_links
      const cleanedSocialLinks = Object.fromEntries(
        Object.entries(formData.social_links || {}).filter(([_, value]) => value)
      );

      const updateData: UserProfileUpdate = {
        ...formData,
        social_links: Object.keys(cleanedSocialLinks).length > 0 ? cleanedSocialLinks : undefined,
      };

      await profileService.updateProfile(updateData);
      toast.success('Perfil atualizado com sucesso!');
      router.push(paths.dashboard.profile.root);
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      toast.error('Erro ao salvar perfil');
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name?: string | null) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <DashboardContent>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </DashboardContent>
    );
  }

  const displayName = formData.display_name || `${formData.first_name || ''} ${formData.last_name || ''}`.trim() || profile?.email?.split('@')[0] || 'Usuario';

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Editar Perfil"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Perfil', href: paths.dashboard.profile.root },
          { name: 'Editar' },
        ]}
        sx={{ mb: 3 }}
      />

      <Grid container spacing={3}>
        {/* Sidebar - Avatar */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 5 }}>
              <Box sx={{ position: 'relative', display: 'inline-block' }}>
                <Avatar
                  src={profile?.avatar_url || undefined}
                  sx={{
                    width: 120,
                    height: 120,
                    fontSize: 40,
                    bgcolor: 'primary.main',
                    border: (theme) => `4px solid ${alpha(theme.palette.primary.main, 0.24)}`,
                  }}
                >
                  {getInitials(displayName)}
                </Avatar>

                {uploadingAvatar && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'rgba(0, 0, 0, 0.5)',
                      borderRadius: '50%',
                    }}
                  >
                    <CircularProgress size={32} sx={{ color: 'white' }} />
                  </Box>
                )}
              </Box>

              <Typography variant="h6" sx={{ mt: 2 }}>
                {displayName}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {profile?.email}
              </Typography>

              <Button
                component="label"
                variant="outlined"
                startIcon={<Iconify icon="solar:camera-add-bold" />}
                sx={{ mt: 3 }}
                disabled={uploadingAvatar}
              >
                Alterar Foto
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleAvatarUpload}
                />
              </Button>

              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                JPG, PNG ou GIF. Max 5MB
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Main Content */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {/* Basic Info */}
            <Card>
              <CardHeader title="Informacoes Basicas" />
              <CardContent>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Nome de Exibicao"
                      value={formData.display_name}
                      onChange={handleChange('display_name')}
                      placeholder="Como voce quer ser chamado"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Primeiro Nome"
                      value={formData.first_name}
                      onChange={handleChange('first_name')}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Sobrenome"
                      value={formData.last_name}
                      onChange={handleChange('last_name')}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Telefone"
                      value={formData.phone}
                      onChange={handleChange('phone')}
                      placeholder="(11) 99999-9999"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Localizacao"
                      value={formData.location}
                      onChange={handleChange('location')}
                      placeholder="Sao Paulo, Brasil"
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Bio"
                      value={formData.bio}
                      onChange={handleChange('bio')}
                      multiline
                      rows={3}
                      placeholder="Conte um pouco sobre voce..."
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Professional Info */}
            <Card>
              <CardHeader title="Informacoes Profissionais" />
              <CardContent>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Cargo"
                      value={formData.job_title}
                      onChange={handleChange('job_title')}
                      placeholder="Desenvolvedor, Designer, etc."
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Empresa"
                      value={formData.company}
                      onChange={handleChange('company')}
                      placeholder="Nome da sua empresa"
                    />
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Website"
                      value={formData.website}
                      onChange={handleChange('website')}
                      placeholder="https://seu-site.com"
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Iconify icon="eva:link-2-fill" width={20} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Social Links */}
            <Card>
              <CardHeader title="Redes Sociais" />
              <CardContent>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="LinkedIn"
                      value={formData.social_links?.linkedin}
                      onChange={handleSocialChange('linkedin')}
                      placeholder="https://linkedin.com/in/seu-perfil"
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Iconify icon="socials:linkedin" width={20} sx={{ color: '#0077B5' }} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Twitter/X"
                      value={formData.social_links?.twitter}
                      onChange={handleSocialChange('twitter')}
                      placeholder="https://twitter.com/seu-usuario"
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Iconify icon="socials:twitter" width={20} sx={{ color: '#1DA1F2' }} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="GitHub"
                      value={formData.social_links?.github}
                      onChange={handleSocialChange('github')}
                      placeholder="https://github.com/seu-usuario"
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Iconify icon="socials:github" width={20} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Instagram"
                      value={formData.social_links?.instagram}
                      onChange={handleSocialChange('instagram')}
                      placeholder="https://instagram.com/seu-usuario"
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Iconify icon="socials:instagram" width={20} sx={{ color: '#E4405F' }} />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Actions */}
            <Stack direction="row" justifyContent="flex-end" spacing={2}>
              <Button
                variant="outlined"
                onClick={() => router.push(paths.dashboard.profile.root)}
              >
                Cancelar
              </Button>

              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={20} /> : <Iconify icon="solar:check-circle-bold" />}
              >
                {saving ? 'Salvando...' : 'Salvar Alteracoes'}
              </Button>
            </Stack>
          </Stack>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
