import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { WahaAdminView } from 'src/sections/chat/waha-admin';

// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: `Administração WhatsApp - ${CONFIG.appName}`,
  description: 'Gerencie instâncias do WhatsApp conectadas ao WAHA',
};

export default function Page() {
  return <WahaAdminView />;
}
