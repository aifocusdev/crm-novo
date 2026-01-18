'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

// ----------------------------------------------------------------------

export function LandingFooter() {
  const theme = useTheme();
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        py: 5,
        bgcolor: alpha(theme.palette.grey[900], 0.96),
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={3} alignItems="center" textAlign="center">
          <Typography
            variant="h6"
            sx={{
              color: 'common.white',
              fontWeight: 700,
            }}
          >
            AI Focus Company
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: alpha(theme.palette.common.white, 0.6),
            }}
          >
            Sistema de CRM inteligente para gestao de clientes e negocios.
          </Typography>

          <Typography
            variant="caption"
            sx={{
              color: alpha(theme.palette.common.white, 0.4),
            }}
          >
            {currentYear} AI Focus Company. Todos os direitos reservados.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
