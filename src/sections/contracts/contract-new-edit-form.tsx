'use client';

import type { Company } from 'src/types/crm';
import type { Contract, ContractTemplate } from 'src/types/contracts';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import ListItemButton from '@mui/material/ListItemButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { companiesApi } from 'src/services/crm';
import { contractsService, contractTemplatesService } from 'src/services/contracts';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { CONTRACT_STATUS_OPTIONS, CONTRACT_TEMPLATE_CATEGORIES } from 'src/types/contracts';

// ----------------------------------------------------------------------

const ContractSchema = z.object({
  title: z.string().min(1, 'Titulo e obrigatorio'),
  company_id: z.string().min(1, 'Selecione uma empresa'),
  contact_id: z.string().optional(),
  status: z.enum(['draft', 'pending_signature', 'active', 'expired', 'cancelled', 'completed']),
  contract_value: z.coerce.number().min(0, 'Valor deve ser maior ou igual a zero'),
  start_date: z.string().min(1, 'Data de inicio e obrigatoria'),
  end_date: z.string().optional(),
  content: z.string().optional(),
  terms: z.string().optional(),
  notes: z.string().optional(),
  is_renewable: z.boolean(),
  renewal_reminder_days: z.coerce.number().optional(),
  // Campos adicionais para variáveis
  service_description: z.string().optional(),
  service_quantity: z.coerce.number().optional(),
  service_unit_value: z.coerce.number().optional(),
  payment_method: z.string().optional(),
  payment_due_day: z.string().optional(),
  installments: z.coerce.number().optional(),
});

type ContractSchemaType = z.infer<typeof ContractSchema>;

// ----------------------------------------------------------------------

type Props = {
  currentContract?: Contract;
};

export function ContractNewEditForm({ currentContract }: Props) {
  const router = useRouter();
  const templateDialog = useBoolean();
  const previewDialog = useBoolean();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
  const [activeTab, setActiveTab] = useState(0);

  // Fetch companies and templates
  const fetchData = useCallback(async () => {
    try {
      const [companiesData, templatesData] = await Promise.all([
        companiesApi.list({}),
        contractTemplatesService.list({ is_active: true }),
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

  const defaultValues = useMemo<ContractSchemaType>(
    () => ({
      title: currentContract?.title || '',
      company_id: currentContract?.company_id || '',
      contact_id: currentContract?.contact_id || '',
      status: currentContract?.status || 'draft',
      contract_value: (currentContract as any)?.contract_value || currentContract?.value || 0,
      start_date: currentContract?.start_date || new Date().toISOString().split('T')[0],
      end_date: currentContract?.end_date || '',
      content: (currentContract as any)?.content || '',
      terms: currentContract?.terms || '',
      notes: (currentContract as any)?.notes || '',
      is_renewable: (currentContract as any)?.is_renewable || false,
      renewal_reminder_days: (currentContract as any)?.renewal_reminder_days || 30,
      service_description: '',
      service_quantity: 1,
      service_unit_value: 0,
      payment_method: 'Boleto Bancario',
      payment_due_day: 'Todo dia 10',
      installments: 1,
    }),
    [currentContract]
  );

  const methods = useForm<ContractSchemaType>({
    resolver: zodResolver(ContractSchema) as any,
    defaultValues,
  });

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const watchedValues = watch();
  const selectedCompany = companies.find((c) => c.id === watchedValues.company_id);

  // Process template with variables
  const processTemplate = useCallback((template: string, data: ContractSchemaType) => {
    let processed = template;

    // Get selected company data
    const company = companies.find((c) => c.id === data.company_id);

    // Replace variables
    const replacements: Record<string, string> = {
      // Client data
      '{{cliente.nome}}': company?.name || '[NOME DO CLIENTE]',
      '{{cliente.documento}}': company?.document || '[DOCUMENTO]',
      '{{cliente.email}}': company?.email || '[EMAIL]',
      '{{cliente.telefone}}': company?.phone || '[TELEFONE]',
      '{{cliente.endereco}}': company?.address_street || '[ENDERECO]',
      '{{cliente.cidade}}': company?.address_city || '[CIDADE]',
      '{{cliente.estado}}': company?.address_state || '[ESTADO]',
      '{{cliente.cep}}': company?.address_zipcode || '[CEP]',

      // Contract data
      '{{contrato.numero}}': '[AUTO-GERADO]',
      '{{contrato.titulo}}': data.title || '[TITULO]',
      '{{contrato.objeto}}': data.service_description || '[OBJETO DO CONTRATO]',
      '{{contrato.vigencia}}': calculateVigencia(data.start_date, data.end_date),

      // Service data
      '{{servico.descricao}}': data.service_description || '[DESCRICAO DO SERVICO]',
      '{{servico.quantidade}}': String(data.service_quantity || 1),
      '{{servico.valor_unitario}}': formatCurrency(data.service_unit_value || 0),

      // Payment data
      '{{valor.total}}': formatCurrency(data.contract_value),
      '{{valor.extenso}}': numberToWords(data.contract_value),
      '{{valor.parcelas}}': String(data.installments || 1),
      '{{valor.parcela}}': formatCurrency((data.contract_value || 0) / (data.installments || 1)),
      '{{pagamento.forma}}': data.payment_method || '[FORMA DE PAGAMENTO]',
      '{{pagamento.vencimento}}': data.payment_due_day || '[DIA DE VENCIMENTO]',

      // Dates
      '{{data.atual}}': formatDateExtended(new Date().toISOString()),
      '{{data.inicio}}': formatDate(data.start_date),
      '{{data.fim}}': data.end_date ? formatDate(data.end_date) : '[DATA DE TERMINO]',
      '{{data.assinatura}}': formatDateExtended(new Date().toISOString()),
    };

    Object.entries(replacements).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(escapeRegex(key), 'g'), value);
    });

    return processed;
  }, [companies]);

  // Handle template selection
  const handleSelectTemplate = useCallback((template: ContractTemplate) => {
    setSelectedTemplate(template);
    const processedContent = processTemplate(template.content, watchedValues);
    setValue('content', processedContent);
    templateDialog.onFalse();
    toast.success('Modelo aplicado! O conteudo foi preenchido com os dados disponiveis.');
  }, [processTemplate, watchedValues, setValue, templateDialog]);

  // Update content when values change (if template is selected)
  const handleUpdateContent = useCallback(() => {
    if (selectedTemplate) {
      const processedContent = processTemplate(selectedTemplate.content, watchedValues);
      setValue('content', processedContent);
    }
  }, [selectedTemplate, processTemplate, watchedValues, setValue]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      const submitData = {
        title: data.title,
        company_id: data.company_id,
        contact_id: data.contact_id || null,
        contract_value: data.contract_value,
        content: data.content,
        terms: data.terms,
        start_date: data.start_date,
        end_date: data.end_date || null,
        status: data.status,
        is_renewable: data.is_renewable,
        renewal_reminder_days: data.renewal_reminder_days,
        notes: data.notes,
      };

      if (currentContract) {
        await contractsService.update(currentContract.id, submitData);
        toast.success('Contrato atualizado com sucesso!');
      } else {
        await contractsService.create(submitData);
        toast.success('Contrato criado com sucesso!');
      }
      router.push(paths.dashboard.contracts.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar contrato');
    }
  });

  return (
    <>
      <Form methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={3}>
              {/* Template Selection */}
              {!currentContract && (
                <Card>
                  <CardHeader
                    title="Modelo de Contrato"
                    action={
                      <Button
                        variant="outlined"
                        startIcon={<Iconify icon="solar:file-text-bold" />}
                        onClick={templateDialog.onTrue}
                      >
                        {selectedTemplate ? 'Trocar Modelo' : 'Selecionar Modelo'}
                      </Button>
                    }
                  />
                  <Stack sx={{ p: 3 }}>
                    {selectedTemplate ? (
                      <Alert severity="success" icon={<Iconify icon="solar:check-circle-bold" />}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <span>Modelo selecionado: <strong>{selectedTemplate.name}</strong></span>
                          <Chip
                            size="small"
                            label={CONTRACT_TEMPLATE_CATEGORIES.find(c => c.value === selectedTemplate.category)?.label || 'Outro'}
                            variant="soft"
                          />
                        </Stack>
                      </Alert>
                    ) : (
                      <Alert severity="info">
                        Selecione um modelo para preencher automaticamente o contrato com variaveis dinamicas.
                      </Alert>
                    )}
                  </Stack>
                </Card>
              )}

              {/* Tabs */}
              <Card>
                <Tabs
                  value={activeTab}
                  onChange={(_, v) => setActiveTab(v)}
                  sx={{ px: 3, borderBottom: 1, borderColor: 'divider' }}
                >
                  <Tab label="Informacoes Basicas" />
                  <Tab label="Servicos e Valores" />
                  <Tab label="Conteudo do Contrato" />
                </Tabs>

                {/* Tab 0: Basic Info */}
                {activeTab === 0 && (
                  <Stack spacing={3} sx={{ p: 3 }}>
                    <Field.Text name="title" label="Titulo do Contrato" />

                    <Field.Select name="company_id" label="Empresa/Cliente">
                      <MenuItem value="">Selecione...</MenuItem>
                      {companies.map((company) => (
                        <MenuItem key={company.id} value={company.id}>
                          {company.name}
                        </MenuItem>
                      ))}
                    </Field.Select>

                    {selectedCompany && (
                      <Alert severity="info" sx={{ '& .MuiAlert-message': { width: '100%' } }}>
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>Dados do Cliente:</Typography>
                        <Box sx={{ display: 'grid', gap: 0.5, gridTemplateColumns: 'repeat(2, 1fr)' }}>
                          <Typography variant="body2">Documento: {selectedCompany.document || '-'}</Typography>
                          <Typography variant="body2">Email: {selectedCompany.email || '-'}</Typography>
                          <Typography variant="body2">Telefone: {selectedCompany.phone || '-'}</Typography>
                          <Typography variant="body2">Cidade: {selectedCompany.address_city || '-'}</Typography>
                        </Box>
                      </Alert>
                    )}

                    <Box
                      sx={{
                        display: 'grid',
                        gap: 3,
                        gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                      }}
                    >
                      <Field.Select name="status" label="Status">
                        {CONTRACT_STATUS_OPTIONS.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Field.Select>

                      <Field.Switch name="is_renewable" label="Contrato Renovavel" />
                    </Box>

                    <Box
                      sx={{
                        display: 'grid',
                        gap: 3,
                        gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                      }}
                    >
                      <Field.DatePicker name="start_date" label="Data de Inicio" />
                      <Field.DatePicker name="end_date" label="Data de Termino" />
                    </Box>

                    <Field.Text
                      name="notes"
                      label="Observacoes Internas"
                      multiline
                      rows={3}
                    />
                  </Stack>
                )}

                {/* Tab 1: Services & Values */}
                {activeTab === 1 && (
                  <Stack spacing={3} sx={{ p: 3 }}>
                    <Typography variant="subtitle1">Descricao do Servico/Produto</Typography>

                    <Field.Text
                      name="service_description"
                      label="Descricao do Servico"
                      multiline
                      rows={3}
                      placeholder="Descreva detalhadamente o servico ou produto a ser fornecido..."
                    />

                    <Box
                      sx={{
                        display: 'grid',
                        gap: 3,
                        gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                      }}
                    >
                      <Field.Text
                        name="service_quantity"
                        label="Quantidade"
                        type="number"
                        slotProps={{ input: { inputProps: { min: 1 } } }}
                      />
                      <Field.Text
                        name="service_unit_value"
                        label="Valor Unitario"
                        type="number"
                        slotProps={{
                          input: {
                            startAdornment: <InputAdornment position="start">R$</InputAdornment>,
                            inputProps: { min: 0, step: 0.01 },
                          },
                        }}
                      />
                    </Box>

                    <Divider />

                    <Typography variant="subtitle1">Valores e Pagamento</Typography>

                    <Box
                      sx={{
                        display: 'grid',
                        gap: 3,
                        gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                      }}
                    >
                      <Field.Text
                        name="contract_value"
                        label="Valor Total do Contrato"
                        type="number"
                        slotProps={{
                          input: {
                            startAdornment: <InputAdornment position="start">R$</InputAdornment>,
                            inputProps: { min: 0, step: 0.01 },
                          },
                        }}
                      />
                      <Field.Text
                        name="installments"
                        label="Numero de Parcelas"
                        type="number"
                        slotProps={{ input: { inputProps: { min: 1 } } }}
                      />
                    </Box>

                    {watchedValues.contract_value && watchedValues.contract_value > 0 && watchedValues.installments && watchedValues.installments > 0 && (
                      <Alert severity="info">
                        Valor por parcela: <strong>{formatCurrency(watchedValues.contract_value / watchedValues.installments)}</strong>
                      </Alert>
                    )}

                    <Box
                      sx={{
                        display: 'grid',
                        gap: 3,
                        gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                      }}
                    >
                      <Field.Select name="payment_method" label="Forma de Pagamento">
                        <MenuItem value="Boleto Bancario">Boleto Bancario</MenuItem>
                        <MenuItem value="Transferencia Bancaria">Transferencia Bancaria</MenuItem>
                        <MenuItem value="PIX">PIX</MenuItem>
                        <MenuItem value="Cartao de Credito">Cartao de Credito</MenuItem>
                        <MenuItem value="Cartao de Debito">Cartao de Debito</MenuItem>
                        <MenuItem value="Dinheiro">Dinheiro</MenuItem>
                        <MenuItem value="Cheque">Cheque</MenuItem>
                      </Field.Select>

                      <Field.Text
                        name="payment_due_day"
                        label="Vencimento"
                        placeholder="Ex: Todo dia 10"
                      />
                    </Box>

                    {selectedTemplate && (
                      <Button
                        variant="outlined"
                        onClick={handleUpdateContent}
                        startIcon={<Iconify icon="solar:restart-bold" />}
                      >
                        Atualizar Conteudo com Novos Valores
                      </Button>
                    )}
                  </Stack>
                )}

                {/* Tab 2: Contract Content */}
                {activeTab === 2 && (
                  <Stack spacing={3} sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle1">Conteudo do Contrato</Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={previewDialog.onTrue}
                        startIcon={<Iconify icon="solar:eye-bold" />}
                      >
                        Visualizar
                      </Button>
                    </Box>

                    <Field.Text
                      name="content"
                      label="Conteudo"
                      multiline
                      rows={25}
                      slotProps={{
                        input: {
                          sx: {
                            fontFamily: 'monospace',
                            fontSize: '0.875rem',
                          },
                        },
                      }}
                    />

                    <Divider />

                    <Field.Text
                      name="terms"
                      label="Termos Adicionais (opcional)"
                      multiline
                      rows={4}
                      placeholder="Clausulas adicionais ou termos especificos para este contrato..."
                    />
                  </Stack>
                )}
              </Card>
            </Stack>
          </Grid>

          {/* Sidebar */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={3}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={2}>
                  <LoadingButton
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    loading={isSubmitting}
                  >
                    {currentContract ? 'Salvar Alteracoes' : 'Criar Contrato'}
                  </LoadingButton>

                  <Button
                    fullWidth
                    variant="outlined"
                    size="large"
                    onClick={() => router.push(paths.dashboard.contracts.root)}
                  >
                    Cancelar
                  </Button>
                </Stack>
              </Card>

              {/* Quick Info */}
              <Card sx={{ p: 3 }}>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>Resumo</Typography>
                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Cliente:</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {selectedCompany?.name || '-'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Valor:</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {formatCurrency(watchedValues.contract_value)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Parcelas:</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {watchedValues.installments}x de {formatCurrency(watchedValues.contract_value / (watchedValues.installments || 1))}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Inicio:</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {watchedValues.start_date ? formatDate(watchedValues.start_date) : '-'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">Status:</Typography>
                    <Label color={getStatusColor(watchedValues.status)}>
                      {CONTRACT_STATUS_OPTIONS.find(s => s.value === watchedValues.status)?.label}
                    </Label>
                  </Box>
                </Stack>
              </Card>

              {/* Templates Link */}
              <Card sx={{ p: 3 }}>
                <Stack spacing={2}>
                  <Typography variant="subtitle2">Modelos de Contrato</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Gerencie seus modelos de contrato para reutilizar em novos contratos.
                  </Typography>
                  <Button
                    variant="text"
                    endIcon={<Iconify icon="eva:arrow-forward-fill" />}
                    onClick={() => router.push(paths.dashboard.contracts.templates.root)}
                  >
                    Gerenciar Modelos
                  </Button>
                </Stack>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Form>

      {/* Template Selection Dialog */}
      <Dialog open={templateDialog.value} onClose={templateDialog.onFalse} maxWidth="sm" fullWidth>
        <DialogTitle>Selecionar Modelo de Contrato</DialogTitle>
        <DialogContent>
          {templates.length === 0 ? (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Nenhum modelo disponivel. Crie um modelo primeiro.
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
                    <Iconify
                      icon="solar:file-text-bold"
                      width={24}
                      sx={{ color: template.is_default ? 'primary.main' : 'text.secondary' }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <span>{template.name}</span>
                        {template.is_default && (
                          <Chip size="small" label="Padrao" color="primary" variant="soft" />
                        )}
                      </Stack>
                    }
                    secondary={
                      <span>
                        {CONTRACT_TEMPLATE_CATEGORIES.find(c => c.value === template.category)?.label || 'Outro'}
                        {template.description && ` - ${template.description}`}
                      </span>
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
            onClick={() => router.push(paths.dashboard.contracts.templates.new)}
          >
            Criar Novo Modelo
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewDialog.value} onClose={previewDialog.onFalse} maxWidth="md" fullWidth>
        <DialogTitle>Pre-visualizacao do Contrato</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              p: 3,
              bgcolor: 'background.neutral',
              borderRadius: 1,
              whiteSpace: 'pre-wrap',
              fontFamily: 'inherit',
              maxHeight: '70vh',
              overflowY: 'auto',
            }}
          >
            <Typography variant="body2">
              {watchedValues.content || 'Nenhum conteudo disponivel'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={previewDialog.onFalse}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// Helper functions
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR');
}

function formatDateExtended(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const months = [
    'Janeiro', 'Fevereiro', 'Marco', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  return `${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
}

function calculateVigencia(startDate: string, endDate?: string): string {
  if (!startDate || !endDate) return '[VIGENCIA]';
  const start = new Date(startDate);
  const end = new Date(endDate);
  const months = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30));
  if (months < 12) {
    return `${months} mes${months > 1 ? 'es' : ''}`;
  }
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (remainingMonths === 0) {
    return `${years} ano${years > 1 ? 's' : ''}`;
  }
  return `${years} ano${years > 1 ? 's' : ''} e ${remainingMonths} mes${remainingMonths > 1 ? 'es' : ''}`;
}

function numberToWords(value: number): string {
  if (!value || value === 0) return 'zero reais';

  const units = ['', 'um', 'dois', 'tres', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
  const teens = ['dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const tens = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const hundreds = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

  const convertGroup = (n: number): string => {
    if (n === 0) return '';
    if (n === 100) return 'cem';
    if (n < 10) return units[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) {
      const t = Math.floor(n / 10);
      const u = n % 10;
      return tens[t] + (u ? ' e ' + units[u] : '');
    }
    const h = Math.floor(n / 100);
    const rest = n % 100;
    return hundreds[h] + (rest ? ' e ' + convertGroup(rest) : '');
  };

  const intPart = Math.floor(value);
  const centPart = Math.round((value - intPart) * 100);

  let result = '';

  if (intPart >= 1000000) {
    const millions = Math.floor(intPart / 1000000);
    result += (millions === 1 ? 'um milhao' : convertGroup(millions) + ' milhoes');
    const rest = intPart % 1000000;
    if (rest > 0) result += ' e ';
  }

  const remaining = intPart % 1000000;
  if (remaining >= 1000) {
    const thousands = Math.floor(remaining / 1000);
    result += (thousands === 1 ? 'mil' : convertGroup(thousands) + ' mil');
    const rest = remaining % 1000;
    if (rest > 0) result += ' e ';
  }

  const lastThree = remaining % 1000;
  if (lastThree > 0) {
    result += convertGroup(lastThree);
  }

  result += intPart === 1 ? ' real' : ' reais';

  if (centPart > 0) {
    result += ' e ' + convertGroup(centPart) + (centPart === 1 ? ' centavo' : ' centavos');
  }

  return result;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getStatusColor(status: string): 'default' | 'warning' | 'success' | 'error' | 'info' {
  const colors: Record<string, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    draft: 'default',
    pending_signature: 'warning',
    active: 'success',
    expired: 'error',
    cancelled: 'default',
    completed: 'info',
  };
  return colors[status] || 'default';
}
