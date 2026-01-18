'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { PageNotFoundIllustration } from 'src/assets/illustrations';

// ----------------------------------------------------------------------

export function NotFoundView() {
  return (
    <Container component="main">
      <Box
        sx={{
          py: 12,
          m: 'auto',
          display: 'flex',
          maxWidth: 400,
          minHeight: '100vh',
          textAlign: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h3" sx={{ mb: 2 }}>
          Pagina nao encontrada!
        </Typography>

        <Typography sx={{ color: 'text.secondary' }}>
          Desculpe, nao conseguimos encontrar a pagina que voce esta procurando. Talvez voce tenha
          digitado a URL incorretamente? Verifique se a URL esta correta.
        </Typography>

        <PageNotFoundIllustration
          sx={{
            my: { xs: 5, sm: 10 },
            height: 260,
          }}
        />

        <Button component={RouterLink} href="/" size="large" variant="contained">
          Voltar para o Inicio
        </Button>
      </Box>
    </Container>
  );
}
