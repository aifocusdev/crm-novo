'use client';

import { use } from 'react';

import { ProposalTemplateEditView } from 'src/sections/proposals/templates';

// ----------------------------------------------------------------------

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <ProposalTemplateEditView id={id} />;
}
