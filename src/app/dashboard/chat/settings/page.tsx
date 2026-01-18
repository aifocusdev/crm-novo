import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { ChatSettingsView } from 'src/sections/chat/settings';

// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: `Configurações do Chat - ${CONFIG.appName}`,
  description: 'Configure as integrações e preferências do módulo de Chat',
};

export default function Page() {
  return <ChatSettingsView />;
}
