'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';
import { paths } from 'src/routes/paths';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function LandingCTA() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: { xs: 10, md: 15 },
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
      }}
    >
      <Container maxWidth="md">
        <Stack spacing={5} alignItems="center" textAlign="center">
          <Stack spacing={3}>
            <Typography
              variant="h2"
              sx={{
                color: 'common.white',
                fontWeight: 700,
              }}
            >
              Pronto para comecar?
            </Typography>

            <Typography
              variant="h6"
              sx={{
                color: alpha(theme.palette.common.white, 0.8),
                fontWeight: 400,
              }}
            >
              Crie sua conta agora e comece a gerenciar seus clientes de forma inteligente.
            </Typography>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button
              component={RouterLink}
              href={paths.auth.supabase.signUp}
              size="large"
              variant="contained"
              color="inherit"
              startIcon={<Iconify icon="solar:forward-bold" />}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                bgcolor: 'common.white',
                color: 'primary.main',
                boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.2)}`,
                '&:hover': {
                  bgcolor: 'grey.100',
                },
              }}
            >
              Comecar Agora
            </Button>

            <Button
              component={RouterLink}
              href={paths.auth.supabase.signIn}
              size="large"
              variant="outlined"
              startIcon={<Iconify icon="solar:play-circle-bold" />}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                borderWidth: 2,
                borderColor: alpha(theme.palette.common.white, 0.5),
                color: 'common.white',
                '&:hover': {
                  borderWidth: 2,
                  borderColor: 'common.white',
                  bgcolor: alpha(theme.palette.common.white, 0.1),
                },
              }}
            >
              Ja tenho conta
            </Button>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
