import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { LandingView } from 'src/sections/landing/view';

// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: `AI Focus Company - CRM Inteligente | ${CONFIG.appName}`,
  description: 'Sistema completo de CRM para gestao de clientes, contatos, tarefas, contratos, financeiro e integracoes com WhatsApp.',
};

export default function Page() {
  return <LandingView />;
}
