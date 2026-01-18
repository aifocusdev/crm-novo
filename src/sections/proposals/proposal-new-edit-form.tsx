'use client';

import type { Company, Contact } from 'src/types/crm';
import type { Proposal, ProposalTemplate } from 'src/types/proposals';
import type { ProposalInsert, ProposalUpdate } from 'src/services/proposals/proposals';

import { z } from 'zod';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CardHeader from '@mui/material/CardHeader';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import ListItemButton from '@mui/material/ListItemButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { fCurrency } from 'src/utils/format-number';

import { contactsApi, companiesApi } from 'src/services/crm';
import { proposalsService, proposalTemplatesService } from 'src/services/proposals';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import {
  PROPOSAL_VARIABLES,
  PROPOSAL_STATUS_OPTIONS,
  PROPOSAL_TEMPLATE_CATEGORIES,
  PROPOSAL_VARIABLE_CATEGORIES,
} from 'src/types/proposals';

// ----------------------------------------------------------------------

const ProposalItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1, { message: 'Descricao e obrigatoria' }),
  quantity: z.number().min(1, { message: 'Quantidade minima e 1' }),
  unit_price: z.number().min(0, { message: 'Preco deve ser maior ou igual a zero' }),
  total: z.number(),
});

const ProposalSchema = z.object({
  title: z.string().min(1, { message: 'Titulo e obrigatorio' }),
  description: z.string().optional(),
  company_id: z.string().optional(),
  contact_id: z.string().optional(),
  status: z.enum(['draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired']),
  items: z.array(ProposalItemSchema),
  subtotal: z.number(),
  discount: z.number().min(0),
  tax: z.number().min(0),
  total: z.number(),
  valid_until: z.string().optional(),
  notes: z.string().optional(),
  content: z.string().optional(),
  terms: z.string().optional(),
});

type ProposalSchemaType = z.infer<typeof ProposalSchema>;

// ----------------------------------------------------------------------

type Props = {
  currentProposal?: Proposal;
};

export function ProposalNewEditForm({ currentProposal }: Props) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [templates, setTemplates] = useState<ProposalTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ProposalTemplate | null>(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [variableTab, setVariableTab] = useState(0);

  const templateDialog = useBoolean();

  const fetchData = useCallback(async () => {
    try {
      const [companiesData, templatesData] = await Promise.all([
        companiesApi.list({}),
        proposalTemplatesService.list({ is_active: true }),
      ]);
      setCompanies(companiesData);
      setTemplates(templatesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const defaultValues = useMemo<ProposalSchemaType>(
    () => ({
      title: currentProposal?.title || '',
      description: currentProposal?.description || '',
      company_id: currentProposal?.company_id || '',
      contact_id: currentProposal?.contact_id || '',
      status: currentProposal?.status || 'draft',
      items: currentProposal?.items || [{ id: '', description: '', quantity: 1, unit_price: 0, total: 0 }],
      subtotal: currentProposal?.subtotal || 0,
      discount: currentProposal?.discount || 0,
      tax: currentProposal?.tax || 0,
      total: currentProposal?.total || 0,
      valid_until: currentProposal?.valid_until || '',
      notes: currentProposal?.notes || '',
      content: (currentProposal?.metadata as any)?.content || '',
      terms: (currentProposal?.metadata as any)?.terms || '',
    }),
    [currentProposal]
  );

  const methods = useForm<ProposalSchemaType>({
    resolver: zodResolver(ProposalSchema),
    defaultValues,
  });

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control: methods.control,
    name: 'items',
  });

  const values = watch();

  // Fetch contacts when company changes
  useEffect(() => {
    const fetchContacts = async () => {
      if (values.company_id) {
        try {
          const data = await contactsApi.list({ company_id: values.company_id });
          setContacts(data);
        } catch (error) {
          console.error('Error fetching contacts:', error);
          setContacts([]);
        }
      } else {
        setContacts([]);
      }
    };
    fetchContacts();
  }, [values.company_id]);

  // Recalculate totals when items change
  useEffect(() => {
    const subtotal = values.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);
    const total = subtotal - values.discount + values.tax;

    setValue('subtotal', subtotal);
    setValue('total', total);

    values.items.forEach((item, index) => {
      const itemTotal = item.quantity * item.unit_price;
      if (item.total !== itemTotal) {
        setValue(`items.${index}.total`, itemTotal);
      }
    });
  }, [values.items, values.discount, values.tax, setValue]);

  const handleAddItem = () => {
    append({ id: '', description: '', quantity: 1, unit_price: 0, total: 0 });
  };

  const handleRemoveItem = (index: number) => {
    remove(index);
  };

  const handleSelectTemplate = (template: ProposalTemplate) => {
    setSelectedTemplate(template);

    // Apply template content
    setValue('content', template.content);

    // Apply default terms if available
    if (template.default_terms) {
      setValue('terms', template.default_terms);
    }

    // Apply default validity
    if (template.default_validity_days) {
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + template.default_validity_days);
      setValue('valid_until', validUntil.toISOString().split('T')[0]);
    }

    // Apply default items if available
    if (template.default_items && template.default_items.length > 0) {
      const newItems = template.default_items.map((item) => ({
        id: '',
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total: item.quantity * item.unit_price,
      }));
      setValue('items', newItems);
    }

    templateDialog.onFalse();
    toast.success(`Modelo "${template.name}" aplicado!`);
  };

  const handleInsertVariable = useCallback(
    (variableKey: string) => {
      const textarea = textareaRef.current;
      const currentContent = values.content || '';

      if (!textarea) {
        setValue('content', `${currentContent}${variableKey}`);
        return;
      }

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent = currentContent.substring(0, start) + variableKey + currentContent.substring(end);
      setValue('content', newContent);

      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + variableKey.length, start + variableKey.length);
      }, 0);
    },
    [values.content, setValue]
  );

  const processContent = useCallback(() => {
    if (!values.content) return '';

    let processed = values.content;
    const selectedCompany = companies.find((c) => c.id === values.company_id);
    const selectedContact = contacts.find((c) => c.id === values.contact_id);

    // Helper functions
    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(value);

    const formatDate = (date: Date) => date.toLocaleDateString('pt-BR');

    const formatDateExtended = (date: Date) => date.toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

    const numberToWords = (value: number): string => {
      const units = ['', 'um', 'dois', 'tres', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
      const teens = ['dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
      const tens = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
      const hundreds = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

      if (value === 0) return 'zero reais';
      if (value === 100) return 'cem reais';

      const intPart = Math.floor(value);
      const centPart = Math.round((value - intPart) * 100);

      let result = '';

      if (intPart >= 1000) {
        const thousands = Math.floor(intPart / 1000);
        result += thousands === 1 ? 'mil' : `${units[thousands]} mil`;
        const remainder = intPart % 1000;
        if (remainder > 0) result += ' e ';
      }

      const remainder = intPart % 1000;
      if (remainder >= 100) {
        result += hundreds[Math.floor(remainder / 100)];
        if (remainder % 100 !== 0) result += ' e ';
      }

      const lastTwo = remainder % 100;
      if (lastTwo >= 10 && lastTwo < 20) {
        result += teens[lastTwo - 10];
      } else {
        if (lastTwo >= 20) {
          result += tens[Math.floor(lastTwo / 10)];
          if (lastTwo % 10 !== 0) result += ' e ';
        }
        if (lastTwo % 10 !== 0 || (lastTwo === 0 && remainder < 100 && intPart > 0 && intPart < 10)) {
          result += units[lastTwo % 10];
        }
      }

      result = result.trim();
      result += intPart === 1 ? ' real' : ' reais';

      if (centPart > 0) {
        result += ' e ';
        if (centPart >= 10 && centPart < 20) {
          result += teens[centPart - 10];
        } else {
          if (centPart >= 20) {
            result += tens[Math.floor(centPart / 10)];
            if (centPart % 10 !== 0) result += ' e ';
          }
          if (centPart % 10 !== 0 || centPart < 10) {
            result += units[centPart % 10];
          }
        }
        result += centPart === 1 ? ' centavo' : ' centavos';
      }

      return result;
    };

    // Build items table
    const buildItemsTable = () => {
      if (!values.items || values.items.length === 0) return '';

      let table = '| Descricao | Qtd | Valor Unit. | Total |\n';
      table += '|-----------|-----|-------------|-------|\n';

      values.items.forEach((item) => {
        table += `| ${item.description} | ${item.quantity} | ${formatCurrency(item.unit_price)} | ${formatCurrency(item.total)} |\n`;
      });

      return table;
    };

    // Replace variables
    const replacements: Record<string, string> = {
      // Client data
      '{{cliente.nome}}': selectedCompany?.name || '[Nome do Cliente]',
      '{{cliente.documento}}': selectedCompany?.document || '[CPF/CNPJ]',
      '{{cliente.email}}': selectedCompany?.email || '[Email]',
      '{{cliente.telefone}}': selectedCompany?.phone || '[Telefone]',
      '{{cliente.endereco}}': selectedCompany?.address_street || '[Endereco]',
      '{{cliente.cidade}}': selectedCompany?.address_city || '[Cidade]',
      '{{cliente.estado}}': selectedCompany?.address_state || '[Estado]',
      '{{cliente.contato}}': selectedContact?.full_name || selectedContact?.first_name || '[Contato]',

      // Proposal data
      '{{proposta.numero}}': currentProposal?.id?.substring(0, 8).toUpperCase() || 'PP-' + new Date().getFullYear() + '-XXXX',
      '{{proposta.titulo}}': values.title || '[Titulo]',
      '{{proposta.descricao}}': values.description || '[Descricao]',

      // Items
      '{{itens.tabela}}': buildItemsTable(),
      '{{itens.quantidade_total}}': String(values.items.reduce((acc, item) => acc + item.quantity, 0)),

      // Values
      '{{valor.subtotal}}': formatCurrency(values.subtotal),
      '{{valor.desconto}}': formatCurrency(values.discount),
      '{{valor.impostos}}': formatCurrency(values.tax),
      '{{valor.total}}': formatCurrency(values.total),
      '{{valor.extenso}}': numberToWords(values.total),
      '{{pagamento.condicoes}}': values.terms || '[Condicoes de Pagamento]',

      // Dates
      '{{data.atual}}': formatDateExtended(new Date()),
      '{{data.emissao}}': formatDate(new Date()),
      '{{data.validade}}': values.valid_until ? formatDate(new Date(values.valid_until)) : '[Data de Validade]',
      '{{validade.dias}}': values.valid_until
        ? `${Math.ceil((new Date(values.valid_until).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} dias`
        : '30 dias',
    };

    Object.entries(replacements).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value);
    });

    return processed;
  }, [values, companies, contacts, currentProposal]);

  const currentCategoryVariables = useMemo(() => {
    const categoryValue = PROPOSAL_VARIABLE_CATEGORIES[variableTab]?.value;
    return PROPOSAL_VARIABLES.filter((v) => v.category === categoryValue);
  }, [variableTab]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      const submitData = {
        ...data,
        metadata: {
          content: data.content,
          terms: data.terms,
          processed_content: processContent(),
        },
      };

      if (currentProposal) {
        await proposalsService.update(currentProposal.id, submitData as ProposalUpdate);
        toast.success('Proposta atualizada com sucesso!');
      } else {
        await proposalsService.create(submitData as ProposalInsert);
        toast.success('Proposta criada com sucesso!');
      }
      router.push(paths.dashboard.proposals.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar proposta');
    }
  });

  return (
    <>
      <Form methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={3}>
              {/* Template Selection */}
              {!currentProposal && (
                <Card sx={{ p: 3 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack spacing={0.5}>
                      <Typography variant="subtitle1">
                        {selectedTemplate ? `Modelo: ${selectedTemplate.name}` : 'Selecionar Modelo'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedTemplate
                          ? 'Modelo aplicado. Voce pode personalizar o conteudo abaixo.'
                          : 'Use um modelo para comecar com uma proposta pre-formatada'}
                      </Typography>
                    </Stack>
                    <Button
                      variant={selectedTemplate ? 'outlined' : 'contained'}
                      startIcon={<Iconify icon="solar:file-text-bold" />}
                      onClick={templateDialog.onTrue}
                    >
                      {selectedTemplate ? 'Trocar Modelo' : 'Escolher Modelo'}
                    </Button>
                  </Stack>
                </Card>
              )}

              {/* Tabs */}
              <Card>
                <Tabs
                  value={currentTab}
                  onChange={(_, value) => setCurrentTab(value)}
                  sx={{ px: 3, pt: 2 }}
                >
                  <Tab label="Informacoes Basicas" />
                  <Tab label="Itens e Valores" />
                  <Tab label="Conteudo da Proposta" />
                </Tabs>

                {/* Tab 0 - Basic Info */}
                {currentTab === 0 && (
                  <Stack spacing={3} sx={{ p: 3 }}>
                    <Field.Text name="title" label="Titulo" />

                    <Field.Text
                      name="description"
                      label="Descricao"
                      multiline
                      rows={2}
                    />

                    <Box
                      sx={{
                        display: 'grid',
                        gap: 3,
                        gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                      }}
                    >
                      <Field.Select name="company_id" label="Empresa">
                        <MenuItem value="">Nenhuma</MenuItem>
                        {companies.map((company) => (
                          <MenuItem key={company.id} value={company.id}>
                            {company.name}
                          </MenuItem>
                        ))}
                      </Field.Select>

                      <Field.Select name="contact_id" label="Contato" disabled={!values.company_id}>
                        <MenuItem value="">Nenhum</MenuItem>
                        {contacts.map((contact) => (
                          <MenuItem key={contact.id} value={contact.id}>
                            {contact.full_name || contact.first_name}
                          </MenuItem>
                        ))}
                      </Field.Select>
                    </Box>

                    <Box
                      sx={{
                        display: 'grid',
                        gap: 3,
                        gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                      }}
                    >
                      <Field.Select name="status" label="Status">
                        {PROPOSAL_STATUS_OPTIONS.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Field.Select>

                      <Field.DatePicker name="valid_until" label="Valida ate" />
                    </Box>
                  </Stack>
                )}

                {/* Tab 1 - Items */}
                {currentTab === 1 && (
                  <Stack spacing={3} sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="flex-end">
                      <Button
                        size="small"
                        startIcon={<Iconify icon="mingcute:add-line" />}
                        onClick={handleAddItem}
                      >
                        Adicionar Item
                      </Button>
                    </Stack>

                    {fields.map((field, index) => (
                      <Stack key={field.id} direction="row" spacing={2} alignItems="center">
                        <Field.Text
                          name={`items.${index}.description`}
                          label="Descricao"
                          sx={{ flex: 3 }}
                        />
                        <Field.Text
                          name={`items.${index}.quantity`}
                          label="Qtd"
                          type="number"
                          sx={{ flex: 1 }}
                          slotProps={{
                            input: { inputProps: { min: 1 } },
                          }}
                        />
                        <Field.Text
                          name={`items.${index}.unit_price`}
                          label="Preco Unit."
                          type="number"
                          sx={{ flex: 1 }}
                          slotProps={{
                            input: { inputProps: { min: 0, step: 0.01 } },
                          }}
                        />
                        <Typography variant="body2" sx={{ flex: 1, textAlign: 'right' }}>
                          {fCurrency(values.items[index]?.quantity * values.items[index]?.unit_price || 0)}
                        </Typography>
                        <IconButton
                          color="error"
                          onClick={() => handleRemoveItem(index)}
                          disabled={fields.length === 1}
                        >
                          <Iconify icon="solar:trash-bin-trash-bold" />
                        </IconButton>
                      </Stack>
                    ))}

                    <Divider />

                    <Stack spacing={1} alignItems="flex-end">
                      <Stack direction="row" spacing={2} sx={{ width: 300 }}>
                        <Typography variant="body2" sx={{ flex: 1 }}>Subtotal:</Typography>
                        <Typography variant="body2">{fCurrency(values.subtotal)}</Typography>
                      </Stack>
                      <Stack direction="row" spacing={2} sx={{ width: 300 }} alignItems="center">
                        <Typography variant="body2" sx={{ flex: 1 }}>Desconto:</Typography>
                        <Field.Text
                          name="discount"
                          type="number"
                          size="small"
                          sx={{ width: 120 }}
                          slotProps={{
                            input: { inputProps: { min: 0, step: 0.01 } },
                          }}
                        />
                      </Stack>
                      <Stack direction="row" spacing={2} sx={{ width: 300 }} alignItems="center">
                        <Typography variant="body2" sx={{ flex: 1 }}>Impostos:</Typography>
                        <Field.Text
                          name="tax"
                          type="number"
                          size="small"
                          sx={{ width: 120 }}
                          slotProps={{
                            input: { inputProps: { min: 0, step: 0.01 } },
                          }}
                        />
                      </Stack>
                      <Divider sx={{ width: 300, my: 1 }} />
                      <Stack direction="row" spacing={2} sx={{ width: 300 }}>
                        <Typography variant="subtitle1" sx={{ flex: 1 }}>Total:</Typography>
                        <Typography variant="subtitle1">{fCurrency(values.total)}</Typography>
                      </Stack>
                    </Stack>

                    <Divider />

                    <Field.Text
                      name="terms"
                      label="Condicoes de Pagamento"
                      multiline
                      rows={3}
                      placeholder="Ex: 50% na aprovacao, 50% na entrega"
                    />
                  </Stack>
                )}

                {/* Tab 2 - Content */}
                {currentTab === 2 && (
                  <Stack spacing={3} sx={{ p: 3 }}>
                    <Alert severity="info">
                      Use as variaveis para inserir dados dinamicos. As variaveis serao substituidas
                      pelos dados reais quando a proposta for gerada.
                    </Alert>

                    <Field.Text
                      name="content"
                      label="Conteudo da Proposta"
                      multiline
                      rows={20}
                      inputRef={textareaRef}
                      slotProps={{
                        input: {
                          sx: { fontFamily: 'monospace', fontSize: '0.875rem' },
                        },
                      }}
                    />

                    <Field.Text
                      name="notes"
                      label="Observacoes Internas"
                      multiline
                      rows={3}
                      placeholder="Notas internas que nao aparecerao na proposta final"
                    />
                  </Stack>
                )}
              </Card>
            </Stack>
          </Grid>

          {/* Right Column */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={3}>
              {/* Actions */}
              <Card sx={{ p: 3 }}>
                <Stack spacing={2}>
                  <LoadingButton
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    loading={isSubmitting}
                  >
                    {currentProposal ? 'Salvar Alteracoes' : 'Criar Proposta'}
                  </LoadingButton>

                  <Button
                    fullWidth
                    variant="outlined"
                    size="large"
                    onClick={() => router.push(paths.dashboard.proposals.root)}
                  >
                    Cancelar
                  </Button>

                  <Divider />

                  <Button
                    fullWidth
                    variant="soft"
                    startIcon={<Iconify icon="solar:file-text-bold" />}
                    onClick={() => router.push(paths.dashboard.proposals.templates.root)}
                  >
                    Gerenciar Modelos
                  </Button>
                </Stack>
              </Card>

              {/* Variables Panel - Only show on content tab */}
              {currentTab === 2 && (
                <Card>
                  <CardHeader
                    title="Variaveis Disponiveis"
                    subheader="Clique para inserir"
                  />

                  <Tabs
                    value={variableTab}
                    onChange={(_, v) => setVariableTab(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}
                  >
                    {PROPOSAL_VARIABLE_CATEGORIES.map((cat) => (
                      <Tab
                        key={cat.value}
                        label={cat.label}
                        icon={<Iconify icon={cat.icon} width={18} />}
                        iconPosition="start"
                        sx={{ minHeight: 48 }}
                      />
                    ))}
                  </Tabs>

                  <Box sx={{ p: 2, maxHeight: 350, overflowY: 'auto' }}>
                    <Stack spacing={1}>
                      {currentCategoryVariables.map((variable) => (
                        <Paper
                          key={variable.key}
                          onClick={() => handleInsertVariable(variable.key)}
                          sx={{
                            p: 1.5,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': {
                              bgcolor: 'action.hover',
                              transform: 'translateX(4px)',
                            },
                          }}
                        >
                          <Chip
                            size="small"
                            label={variable.key}
                            color="primary"
                            variant="soft"
                            sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                          />
                          <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>
                            {variable.label}
                          </Typography>
                          {variable.description && (
                            <Typography variant="caption" color="text.secondary">
                              {variable.description}
                            </Typography>
                          )}
                        </Paper>
                      ))}
                    </Stack>
                  </Box>
                </Card>
              )}

              {/* Preview */}
              {currentTab === 2 && values.content && (
                <Card>
                  <CardHeader title="Pre-visualizacao" />
                  <Box
                    sx={{
                      p: 2,
                      maxHeight: 300,
                      overflowY: 'auto',
                      bgcolor: 'background.neutral',
                      borderRadius: 1,
                      m: 2,
                      mt: 0,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        whiteSpace: 'pre-wrap',
                        fontFamily: 'inherit',
                        fontSize: '0.8rem',
                      }}
                    >
                      {processContent()}
                    </Typography>
                  </Box>
                </Card>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Form>

      {/* Template Selection Dialog */}
      <Dialog open={templateDialog.value} onClose={templateDialog.onFalse} maxWidth="sm" fullWidth>
        <DialogTitle>Selecionar Modelo de Proposta</DialogTitle>
        <DialogContent>
          {templates.length === 0 ? (
            <Alert severity="info" sx={{ mt: 2 }}>
              Nenhum modelo disponivel. Crie um modelo para comecar.
            </Alert>
          ) : (
            <List>
              {templates.map((template) => (
                <ListItemButton
                  key={template.id}
                  onClick={() => handleSelectTemplate(template)}
                  sx={{ borderRadius: 1, mb: 1 }}
                >
                  <ListItemIcon>
                    <Iconify icon="solar:file-text-bold" width={24} />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <span>{template.name}</span>
                        {template.is_default && (
                          <Label variant="soft" color="primary" sx={{ ml: 1 }}>
                            Padrao
                          </Label>
                        )}
                      </Stack>
                    }
                    secondary={
                      <>
                        {template.description && (
                          <Typography variant="caption" component="span">
                            {template.description}
                          </Typography>
                        )}
                        {template.category && (
                          <Chip
                            size="small"
                            label={PROPOSAL_TEMPLATE_CATEGORIES.find((c) => c.value === template.category)?.label || template.category}
                            sx={{ ml: 1 }}
                          />
                        )}
                      </>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={templateDialog.onFalse}>Cancelar</Button>
          <Button
            variant="outlined"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.proposals.templates.new)}
          >
            Criar Novo Modelo
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
