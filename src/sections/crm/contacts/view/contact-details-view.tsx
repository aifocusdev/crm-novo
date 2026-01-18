'use client';

import type { Contact, Company } from 'src/types/crm';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fDate } from 'src/utils/format-time';

import { contactsApi, companiesApi } from 'src/services/crm';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

type ContactDetailsViewProps = {
  id: string;
};

export function ContactDetailsView({ id }: ContactDetailsViewProps) {
  const router = useRouter();
  const [contact, setContact] = useState<Contact | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContact = async () => {
      try {
        const data = await contactsApi.getById(id);
        setContact(data);

        if (data?.company_id) {
          const companyData = await companiesApi.getById(data.company_id);
          setCompany(companyData);
        }
      } catch (error) {
        console.error('Error fetching contact:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, [id]);

  if (loading) {
    return <Container maxWidth="lg">Carregando...</Container>;
  }

  if (!contact) {
    return <Container maxWidth="lg">Contato não encontrado</Container>;
  }

  const fullName = `${contact.first_name} ${contact.last_name || ''}`.trim();

  const statusColor = {
    active: 'success',
    inactive: 'error',
    bounced: 'warning',
  }[contact.status || 'active'] as 'success' | 'error' | 'warning';

  return (
    <Container maxWidth="lg">
      <CustomBreadcrumbs
        heading={fullName}
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'CRM', href: paths.dashboard.crm.root },
          { name: 'Contatos', href: paths.dashboard.crm.contacts.root },
          { name: fullName },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="solar:pen-bold" />}
            onClick={() => router.push(paths.dashboard.crm.contacts.edit(id))}
          >
            Editar
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {/* Informações Básicas */}
            <Card>
              <Stack spacing={2} sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    alt={fullName}
                    src={contact.avatar_url || undefined}
                    sx={{ width: 64, height: 64 }}
                  >
                    {contact.first_name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box flex={1}>
                    <Typography variant="h6">{fullName}</Typography>
                    {contact.job_title && (
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {contact.job_title}
                      </Typography>
                    )}
                  </Box>
                  <Label variant="soft" color={statusColor}>
                    {contact.status === 'active' && 'Ativo'}
                    {contact.status === 'inactive' && 'Inativo'}
                    {contact.status === 'bounced' && 'Bounced'}
                  </Label>
                </Box>

                <Divider />

                <Stack spacing={1.5}>
                  {contact.department && (
                    <Box display="flex" alignItems="center">
                      <Typography variant="body2" sx={{ width: 140, color: 'text.secondary' }}>
                        Departamento:
                      </Typography>
                      <Typography variant="body2">{contact.department}</Typography>
                    </Box>
                  )}

                  {company && (
                    <Box display="flex" alignItems="center">
                      <Typography variant="body2" sx={{ width: 140, color: 'text.secondary' }}>
                        Empresa:
                      </Typography>
                      <Typography
                        variant="body2"
                        component="a"
                        onClick={() => router.push(paths.dashboard.crm.companies.details(company.id))}
                        sx={{ cursor: 'pointer', color: 'primary.main' }}
                      >
                        {company.name}
                      </Typography>
                    </Box>
                  )}

                  {contact.is_decision_maker && (
                    <Box display="flex" alignItems="center">
                      <Typography variant="body2" sx={{ width: 140, color: 'text.secondary' }}>
                        Tipo:
                      </Typography>
                      <Label variant="soft" color="success" sx={{ width: 'fit-content' }}>
                        Tomador de Decisão
                      </Label>
                    </Box>
                  )}
                </Stack>
              </Stack>
            </Card>

            {/* Informações de Contato */}
            <Card>
              <Stack spacing={2} sx={{ p: 3 }}>
                <Typography variant="h6">Contato</Typography>
                <Divider />

                <Stack spacing={1.5}>
                  {contact.email && (
                    <Box display="flex" alignItems="center">
                      <Iconify icon="solar:letter-bold" sx={{ mr: 2, color: 'text.secondary' }} />
                      <Typography variant="body2">{contact.email}</Typography>
                    </Box>
                  )}

                  {contact.phone && (
                    <Box display="flex" alignItems="center">
                      <Iconify icon="solar:phone-bold" sx={{ mr: 2, color: 'text.secondary' }} />
                      <Typography variant="body2">{contact.phone}</Typography>
                    </Box>
                  )}

                  {contact.mobile && (
                    <Box display="flex" alignItems="center">
                      <Iconify icon={'solar:smartphone-2-bold' as any} sx={{ mr: 2, color: 'text.secondary' }} />
                      <Typography variant="body2">{contact.mobile}</Typography>
                    </Box>
                  )}

                  {contact.whatsapp && (
                    <Box display="flex" alignItems="center">
                      <Iconify icon={'ic:baseline-whatsapp' as any} sx={{ mr: 2, color: 'text.secondary' }} />
                      <Typography variant="body2">{contact.whatsapp}</Typography>
                    </Box>
                  )}
                </Stack>
              </Stack>
            </Card>

            {/* Redes Sociais */}
            {(contact.linkedin_url || contact.facebook_url || contact.instagram_url) && (
              <Card>
                <Stack spacing={2} sx={{ p: 3 }}>
                  <Typography variant="h6">Redes Sociais</Typography>
                  <Divider />

                  <Stack spacing={1.5}>
                    {contact.linkedin_url && (
                      <Box display="flex" alignItems="center">
                        <Iconify icon={'mdi:linkedin' as any} sx={{ mr: 2, color: 'text.secondary' }} />
                        <Typography
                          variant="body2"
                          component="a"
                          href={contact.linkedin_url}
                          target="_blank"
                          sx={{ color: 'primary.main' }}
                        >
                          LinkedIn
                        </Typography>
                      </Box>
                    )}

                    {contact.facebook_url && (
                      <Box display="flex" alignItems="center">
                        <Iconify icon={'mdi:facebook' as any} sx={{ mr: 2, color: 'text.secondary' }} />
                        <Typography
                          variant="body2"
                          component="a"
                          href={contact.facebook_url}
                          target="_blank"
                          sx={{ color: 'primary.main' }}
                        >
                          Facebook
                        </Typography>
                      </Box>
                    )}

                    {contact.instagram_url && (
                      <Box display="flex" alignItems="center">
                        <Iconify icon={'mdi:instagram' as any} sx={{ mr: 2, color: 'text.secondary' }} />
                        <Typography
                          variant="body2"
                          component="a"
                          href={contact.instagram_url}
                          target="_blank"
                          sx={{ color: 'primary.main' }}
                        >
                          Instagram
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </Stack>
              </Card>
            )}

            {/* Observações */}
            {contact.notes && (
              <Card>
                <Stack spacing={2} sx={{ p: 3 }}>
                  <Typography variant="h6">Observações</Typography>
                  <Divider />
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {contact.notes}
                  </Typography>
                </Stack>
              </Card>
            )}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            {/* Informações do Sistema */}
            <Card>
              <Stack spacing={2} sx={{ p: 3 }}>
                <Typography variant="h6">Informações do Sistema</Typography>
                <Divider />

                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Data de Criação
                    </Typography>
                    <Typography variant="body2">{fDate(contact.created_at)}</Typography>
                  </Box>

                  {contact.updated_at && (
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Última Atualização
                      </Typography>
                      <Typography variant="body2">{fDate(contact.updated_at)}</Typography>
                    </Box>
                  )}
                </Stack>
              </Stack>
            </Card>

            {/* Ações Rápidas */}
            <Card>
              <Stack spacing={2} sx={{ p: 3 }}>
                <Typography variant="h6">Ações Rápidas</Typography>
                <Divider />

                <Stack spacing={1}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Iconify icon="solar:letter-bold" />}
                    disabled={!contact.email}
                  >
                    Enviar Email
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Iconify icon="solar:phone-bold" />}
                    disabled={!contact.phone && !contact.mobile}
                  >
                    Ligar
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Iconify icon={'ic:baseline-whatsapp' as any} />}
                    disabled={!contact.whatsapp}
                  >
                    WhatsApp
                  </Button>
                </Stack>
              </Stack>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}
