'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import { alpha } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const FEATURES = [
  {
    icon: 'solar:users-group-rounded-bold',
    title: 'CRM Completo',
    description: 'Gerencie empresas, contatos e oportunidades de negocios em um so lugar.',
    color: 'primary',
  },
  {
    icon: 'solar:chat-round-dots-bold',
    title: 'WhatsApp Integrado',
    description: 'Atenda seus clientes pelo WhatsApp diretamente no sistema com WAHA.',
    color: 'success',
  },
  {
    icon: 'solar:wad-of-money-bold',
    title: 'Financeiro',
    description: 'Controle transacoes, contas, categorias e gere relatorios financeiros.',
    color: 'warning',
  },
  {
    icon: 'solar:file-text-bold',
    title: 'Contratos e Propostas',
    description: 'Crie e gerencie contratos e propostas com templates personalizaveis.',
    color: 'info',
  },
  {
    icon: 'solar:bill-list-bold',
    title: 'Gestao de Tarefas',
    description: 'Organize suas atividades com gestao de tarefas e Kanban visual.',
    color: 'error',
  },
  {
    icon: 'solar:calendar-date-bold',
    title: 'Calendario',
    description: 'Acompanhe compromissos e eventos em um calendario integrado.',
    color: 'secondary',
  },
];

// ----------------------------------------------------------------------

export function LandingFeatures() {
  return (
    <Box
      sx={{
        py: { xs: 10, md: 15 },
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={8}>
          <Stack spacing={3} textAlign="center">
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
              Funcionalidades
            </Typography>

            <Typography variant="h2" sx={{ fontWeight: 700 }}>
              Tudo que voce precisa em um so lugar
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'text.secondary',
                maxWidth: 600,
                mx: 'auto',
              }}
            >
              Uma plataforma completa para gerenciar seu negocio com eficiencia e inteligencia.
            </Typography>
          </Stack>

          <Grid container spacing={3}>
            {FEATURES.map((feature) => (
              <Grid key={feature.title} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  sx={{
                    height: '100%',
                    p: 1,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: (t) => `0 24px 48px ${alpha(t.palette.grey[500], 0.16)}`,
                    },
                  }}
                >
                  <CardContent>
                    <Stack spacing={2}>
                      <Box
                        sx={{
                          width: 64,
                          height: 64,
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: `${feature.color}.lighter`,
                        }}
                      >
                        <Iconify
                          icon={feature.icon as any}
                          width={32}
                          sx={{
                            color: `${feature.color}.main`,
                          }}
                        />
                      </Box>

                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {feature.title}
                      </Typography>

                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {feature.description}
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Box>
  );
}
