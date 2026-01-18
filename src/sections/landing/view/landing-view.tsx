'use client';

import Box from '@mui/material/Box';

import { LandingHero } from '../landing-hero';
import { LandingCTA } from '../landing-cta';
import { LandingFooter } from '../landing-footer';
import { LandingFeatures } from '../landing-features';

// ----------------------------------------------------------------------

export function LandingView() {
  return (
    <Box sx={{ overflow: 'hidden' }}>
      <LandingHero />
      <LandingFeatures />
      <LandingCTA />
      <LandingFooter />
    </Box>
  );
}
