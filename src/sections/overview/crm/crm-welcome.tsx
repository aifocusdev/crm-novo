'use client';

import type { BoxProps } from '@mui/material/Box';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

// ----------------------------------------------------------------------

type Props = BoxProps & {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  img?: React.ReactNode;
};

export function CrmWelcome({ title, description, action, img, sx, ...other }: Props) {
  const theme = useTheme();

  return (
    <Box
      sx={[
        () => ({
          p: 5,
          height: 1,
          display: 'flex',
          borderRadius: 2,
          position: 'relative',
          alignItems: 'flex-start',
          flexDirection: 'column',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${theme.vars.palette.primary.main} 0%, ${theme.vars.palette.primary.dark} 100%)`,
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Typography variant="h4" sx={{ color: 'common.white', whiteSpace: 'pre-line', mb: 1 }}>
        {title}
      </Typography>

      <Typography variant="body2" sx={{ color: 'common.white', opacity: 0.8, maxWidth: 360, mb: 3 }}>
        {description}
      </Typography>

      {action}

      {img && (
        <Box
          sx={{
            p: 3,
            right: 0,
            width: 260,
            bottom: 0,
            height: 260,
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
          }}
        >
          {img}
        </Box>
      )}
    </Box>
  );
}
