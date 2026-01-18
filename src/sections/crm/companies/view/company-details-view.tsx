'use client';

import type { Company } from 'src/types/crm';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fDate } from 'src/utils/format-time';

import { companiesApi } from 'src/services/crm';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

type CompanyDetailsViewProps = {
  id: string;
};

export function CompanyDetailsView({ id }: CompanyDetailsViewProps) {
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const data = await companiesApi.getById(id);
        setCompany(data);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        console.error('Error fetching company:', errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [id]);

  if (loading) {
    return <Container maxWidth="lg">Carregando...</Container>;
  }

  if (!company) {
    return <Container maxWidth="lg">Empresa não encontrada</Container>;
  }

  const statusColor = {
    lead: 'warning',
    prospect: 'info',
    customer: 'success',
    inactive: 'error',
  }[company.status || 'lead'] as 'warning' | 'info' | 'success' | 'error';

  return (
    <Container maxWidth="lg">
      <CustomBreadcrumbs
        heading={company.name}
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'CRM', href: paths.dashboard.crm.root },
          { name: 'Empresas', href: paths.dashboard.crm.companies.root },
          { name: company.name },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="solar:pen-bold" />}
            onClick={() => router.push(paths.dashboard.crm.companies.edit(id))}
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
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Typography variant="h6">Informações Básicas</Typography>
                  <Label variant="soft" color={statusColor}>
                    {company.status === 'lead' && 'Lead'}
                    {company.status === 'prospect' && 'Prospect'}
                    {company.status === 'customer' && 'Cliente'}
                    {company.status === 'inactive' && 'Inativo'}
                  </Label>
                </Box>

                <Divider />

                <Stack spacing={1.5}>
                  <Box display="flex" alignItems="center">
                    <Typography variant="body2" sx={{ width: 140, color: 'text.secondary' }}>
                      Nome:
                    </Typography>
                    <Typography variant="body2">{company.name}</Typography>
                  </Box>

                  {company.legal_name && (
                    <Box display="flex" alignItems="center">
                      <Typography variant="body2" sx={{ width: 140, color: 'text.secondary' }}>
                        Razão Social:
                      </Typography>
                      <Typography variant="body2">{company.legal_name}</Typography>
                    </Box>
                  )}

                  {company.document && (
                    <Box display="flex" alignItems="center">
                      <Typography variant="body2" sx={{ width: 140, color: 'text.secondary' }}>
                        CNPJ/CPF:
                      </Typography>
                      <Typography variant="body2">{company.document}</Typography>
                    </Box>
                  )}

                  {company.industry && (
                    <Box display="flex" alignItems="center">
                      <Typography variant="body2" sx={{ width: 140, color: 'text.secondary' }}>
                        Setor:
                      </Typography>
                      <Typography variant="body2">{company.industry}</Typography>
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
                  {company.email && (
                    <Box display="flex" alignItems="center">
                      <Iconify icon="solar:letter-bold" sx={{ mr: 2, color: 'text.secondary' }} />
                      <Typography variant="body2">{company.email}</Typography>
                    </Box>
                  )}

                  {company.phone && (
                    <Box display="flex" alignItems="center">
                      <Iconify icon="solar:phone-bold" sx={{ mr: 2, color: 'text.secondary' }} />
                      <Typography variant="body2">{company.phone}</Typography>
                    </Box>
                  )}

                  {company.website && (
                    <Box display="flex" alignItems="center">
                      <Iconify icon={'solar:global-bold' as any} sx={{ mr: 2, color: 'text.secondary' }} />
                      <Typography
                        variant="body2"
                        component="a"
                        href={company.website}
                        target="_blank"
                        sx={{ color: 'primary.main' }}
                      >
                        {company.website}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Stack>
            </Card>

            {/* Endereço */}
            {(company.address_street || company.address_city || company.address_state) && (
              <Card>
                <Stack spacing={2} sx={{ p: 3 }}>
                  <Typography variant="h6">Endereço</Typography>
                  <Divider />

                  <Stack spacing={0.5}>
                    {company.address_street && <Typography variant="body2">{company.address_street}</Typography>}
                    {(company.address_city || company.address_state) && (
                      <Typography variant="body2">
                        {company.address_city}
                        {company.address_city && company.address_state && ', '}
                        {company.address_state}
                        {company.address_zipcode && ` - ${company.address_zipcode}`}
                      </Typography>
                    )}
                    {company.address_country && <Typography variant="body2">{company.address_country}</Typography>}
                  </Stack>
                </Stack>
              </Card>
            )}

            {/* Observações */}
            {company.notes && (
              <Card>
                <Stack spacing={2} sx={{ p: 3 }}>
                  <Typography variant="h6">Observações</Typography>
                  <Divider />
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {company.notes}
                  </Typography>
                </Stack>
              </Card>
            )}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            {/* Informações Adicionais */}
            <Card>
              <Stack spacing={2} sx={{ p: 3 }}>
                <Typography variant="h6">Informações Adicionais</Typography>
                <Divider />

                <Stack spacing={1.5}>
                  {company.company_size && (
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Porte da Empresa
                      </Typography>
                      <Typography variant="body2">{company.company_size}</Typography>
                    </Box>
                  )}

                  {company.annual_revenue && (
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Faturamento Anual
                      </Typography>
                      <Typography variant="body2">
                        R$ {company.annual_revenue.toLocaleString('pt-BR')}
                      </Typography>
                    </Box>
                  )}

                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Data de Criação
                    </Typography>
                    <Typography variant="body2">{fDate(company.created_at)}</Typography>
                  </Box>

                  {company.updated_at && (
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Última Atualização
                      </Typography>
                      <Typography variant="body2">{fDate(company.updated_at)}</Typography>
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
                    disabled={!company.email}
                  >
                    Enviar Email
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Iconify icon="solar:phone-bold" />}
                    disabled={!company.phone}
                  >
                    Ligar
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Iconify icon={'solar:document-bold' as any} />}
                  >
                    Criar Proposta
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
