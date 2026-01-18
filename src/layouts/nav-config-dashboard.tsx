import type { NavSectionProps } from 'src/components/nav-section';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';

import { Iconify } from 'src/components/iconify';
import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />
);

const ICONS = {
  chat: icon('ic-chat'),
  mail: icon('ic-mail'),
  user: icon('ic-user'),
  kanban: icon('ic-kanban'),
  calendar: icon('ic-calendar'),
  dashboard: icon('ic-dashboard'),
  analytics: icon('ic-analytics'),
  banking: icon('ic-banking'),
  tasks: <Iconify icon={'mdi:checkbox-marked-circle-outline' as any} />,
  contracts: <Iconify icon={'mdi:file-document-outline' as any} />,
  proposals: <Iconify icon={'mdi:file-document-edit-outline' as any} />,
};

// ----------------------------------------------------------------------

export const navData: NavSectionProps['data'] = [
  /**
   * Overview
   */
  {
    subheader: 'Visão Geral',
    items: [
      {
        title: 'Dashboard',
        path: paths.dashboard.root,
        icon: ICONS.dashboard,
      },
    ],
  },
  /**
   * CRM
   */
  {
    subheader: 'CRM',
    items: [
      {
        title: 'Empresas',
        path: paths.dashboard.crm.companies.root,
        icon: ICONS.user,
        children: [
          { title: 'Lista', path: paths.dashboard.crm.companies.root },
          { title: 'Nova Empresa', path: paths.dashboard.crm.companies.new },
        ],
      },
      {
        title: 'Contatos',
        path: paths.dashboard.crm.contacts.root,
        icon: ICONS.user,
        children: [
          { title: 'Lista', path: paths.dashboard.crm.contacts.root },
          { title: 'Novo Contato', path: paths.dashboard.crm.contacts.new },
        ],
      },
    ],
  },
  /**
   * Gestao
   */
  {
    subheader: 'Gestao',
    items: [
      {
        title: 'Tarefas',
        path: paths.dashboard.tasks.root,
        icon: ICONS.tasks,
        children: [
          { title: 'Lista', path: paths.dashboard.tasks.root },
          { title: 'Nova Tarefa', path: paths.dashboard.tasks.new },
        ],
      },
      {
        title: 'Contratos',
        path: paths.dashboard.contracts.root,
        icon: ICONS.contracts,
        children: [
          { title: 'Lista', path: paths.dashboard.contracts.root },
          { title: 'Novo Contrato', path: paths.dashboard.contracts.new },
        ],
      },
      {
        title: 'Propostas',
        path: paths.dashboard.proposals.root,
        icon: ICONS.proposals,
        children: [
          { title: 'Lista', path: paths.dashboard.proposals.root },
          { title: 'Nova Proposta', path: paths.dashboard.proposals.new },
        ],
      },
    ],
  },
  /**
   * Financeiro
   */
  {
    subheader: 'Financeiro',
    items: [
      {
        title: 'Transações',
        path: paths.dashboard.financial.transactions.root,
        icon: ICONS.banking,
      },
      {
        title: 'Contas',
        path: paths.dashboard.financial.accounts.root,
        icon: ICONS.analytics,
      },
      {
        title: 'Categorias',
        path: paths.dashboard.financial.categories.root,
        icon: ICONS.analytics,
      },
      {
        title: 'Relatórios',
        path: paths.dashboard.financial.reports.root,
        icon: ICONS.analytics,
      },
    ],
  },
  /**
   * Ferramentas
   */
  {
    subheader: 'Ferramentas',
    items: [
      {
        title: 'Kanban',
        path: paths.dashboard.kanban,
        icon: ICONS.kanban,
      },
      {
        title: 'Calendário',
        path: paths.dashboard.calendar,
        icon: ICONS.calendar,
      },
      {
        title: 'Chat',
        path: paths.dashboard.chat.root,
        icon: ICONS.chat,
        children: [
          { title: 'Conversas', path: paths.dashboard.chat.root },
          { title: 'WhatsApp Admin', path: paths.dashboard.chat.wahaAdmin },
          { title: 'Configurações', path: paths.dashboard.chat.settings },
        ],
      },
    ],
  },
];
