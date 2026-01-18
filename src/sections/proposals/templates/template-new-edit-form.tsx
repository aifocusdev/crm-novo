'use client';

import type { ProposalTemplate, ProposalVariable } from 'src/types/proposals';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { useRef, useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { proposalTemplatesService } from 'src/services/proposals';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import {
  PROPOSAL_VARIABLES,
  PROPOSAL_TEMPLATE_CATEGORIES,
  PROPOSAL_VARIABLE_CATEGORIES,
} from 'src/types/proposals';

// ----------------------------------------------------------------------

const itemSchema = z.object({
  description: z.string(),
  quantity: z.number().min(1),
  unit_price: z.number().min(0),
});

const TemplateSchema = z.object({
  name: z.string().min(1, 'Nome e obrigatorio'),
  description: z.string().optional(),
  category: z.string().optional(),
  content: z.string().min(1, 'Conteudo do modelo e obrigatorio'),
  default_items: z.array(itemSchema).optional(),
  default_terms: z.string().optional(),
  default_validity_days: z.number().min(1).optional(),
  is_active: z.boolean(),
  is_default: z.boolean(),
});

type TemplateSchemaType = z.infer<typeof TemplateSchema>;

// ----------------------------------------------------------------------

type Props = {
  currentTemplate?: ProposalTemplate;
};

export function ProposalTemplateNewEditForm({ currentTemplate }: Props) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [variableTab, setVariableTab] = useState(0);

  const defaultValues = useMemo<TemplateSchemaType>(
    () => ({
      name: currentTemplate?.name || '',
      description: currentTemplate?.description || '',
      category: currentTemplate?.category || '',
      content: currentTemplate?.content || getDefaultTemplate(),
      default_items: currentTemplate?.default_items || [
        { description: '', quantity: 1, unit_price: 0 },
      ],
      default_terms: currentTemplate?.default_terms || '',
      default_validity_days: currentTemplate?.default_validity_days || 30,
      is_active: currentTemplate?.is_active ?? true,
      is_default: currentTemplate?.is_default ?? false,
    }),
    [currentTemplate]
  );

  const methods = useForm<TemplateSchemaType>({
    resolver: zodResolver(TemplateSchema),
    defaultValues,
  });

  const {
    watch,
    setValue,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'default_items',
  });

  const content = watch('content');

  const onSubmit = handleSubmit(async (data) => {
    try {
      // Filter out empty items
      const filteredItems = (data.default_items || []).filter(
        (item) => item.description.trim() !== ''
      );

      const submitData = {
        ...data,
        default_items: filteredItems.length > 0 ? filteredItems : undefined,
      };

      if (currentTemplate) {
        await proposalTemplatesService.update(currentTemplate.id, submitData);
        toast.success('Modelo atualizado com sucesso!');
      } else {
        await proposalTemplatesService.create(submitData);
        toast.success('Modelo criado com sucesso!');
      }
      router.push(paths.dashboard.proposals.templates.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar modelo');
    }
  });

  const handleInsertVariable = useCallback(
    (variable: ProposalVariable) => {
      const textarea = textareaRef.current;
      if (!textarea) {
        setValue('content', `${content}${variable.key}`);
        return;
      }

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent =
        content.substring(0, start) + variable.key + content.substring(end);
      setValue('content', newContent);

      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + variable.key.length, start + variable.key.length);
      }, 0);
    },
    [content, setValue]
  );

  const currentCategoryVariables = useMemo(() => {
    const categoryValue = PROPOSAL_VARIABLE_CATEGORIES[variableTab]?.value;
    return PROPOSAL_VARIABLES.filter((v) => v.category === categoryValue);
  }, [variableTab]);

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        {/* Left Column - Form */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            <Card>
              <CardHeader title="Informacoes do Modelo" />
              <Stack spacing={3} sx={{ p: 3 }}>
                <Field.Text name="name" label="Nome do Modelo" />

                <Field.Text
                  name="description"
                  label="Descricao (opcional)"
                  multiline
                  rows={2}
                />

                <Box
                  sx={{
                    display: 'grid',
                    gap: 3,
                    gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(3, 1fr)' },
                  }}
                >
                  <Field.Select name="category" label="Categoria">
                    <MenuItem value="">Selecione...</MenuItem>
                    {PROPOSAL_TEMPLATE_CATEGORIES.map((cat) => (
                      <MenuItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </MenuItem>
                    ))}
                  </Field.Select>

                  <Field.Text
                    name="default_validity_days"
                    label="Validade Padrao (dias)"
                    type="number"
                  />

                  <Stack direction="row" spacing={2} alignItems="center">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={watch('is_active')}
                          onChange={(e) => setValue('is_active', e.target.checked)}
                        />
                      }
                      label="Ativo"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={watch('is_default')}
                          onChange={(e) => setValue('is_default', e.target.checked)}
                        />
                      }
                      label="Padrao"
                    />
                  </Stack>
                </Box>
              </Stack>
            </Card>

            {/* Default Items */}
            <Card>
              <CardHeader
                title="Itens Padrao"
                subheader="Itens que serao adicionados automaticamente ao usar este modelo"
                action={
                  <Button
                    size="small"
                    startIcon={<Iconify icon="mingcute:add-line" />}
                    onClick={() => append({ description: '', quantity: 1, unit_price: 0 })}
                  >
                    Adicionar Item
                  </Button>
                }
              />
              <Box sx={{ p: 3 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Descricao</TableCell>
                      <TableCell sx={{ width: 100 }}>Qtd</TableCell>
                      <TableCell sx={{ width: 150 }}>Valor Unit.</TableCell>
                      <TableCell sx={{ width: 50 }} />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell>
                          <Field.Text
                            name={`default_items.${index}.description`}
                            size="small"
                            placeholder="Descricao do item"
                          />
                        </TableCell>
                        <TableCell>
                          <Field.Text
                            name={`default_items.${index}.quantity`}
                            type="number"
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Field.Text
                            name={`default_items.${index}.unit_price`}
                            type="number"
                            size="small"
                            slotProps={{
                              input: {
                                startAdornment: <InputAdornment position="start">R$</InputAdornment>,
                              },
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => remove(index)}
                            disabled={fields.length === 1}
                          >
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Card>

            {/* Content */}
            <Card>
              <CardHeader title="Conteudo da Proposta" />
              <Stack spacing={3} sx={{ p: 3 }}>
                <Alert severity="info">
                  Use as variaveis do painel lateral para inserir dados dinamicos na proposta.
                  Clique em uma variavel para inseri-la na posicao do cursor.
                </Alert>

                <Field.Text
                  name="content"
                  label="Conteudo"
                  multiline
                  rows={20}
                  inputRef={textareaRef}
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
                  name="default_terms"
                  label="Termos e Condicoes Padrao"
                  multiline
                  rows={4}
                  placeholder="Ex: Proposta valida por 30 dias. Forma de pagamento a combinar..."
                />
              </Stack>
            </Card>
          </Stack>
        </Grid>

        {/* Right Column - Variables & Actions */}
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
                  {currentTemplate ? 'Salvar Alteracoes' : 'Criar Modelo'}
                </LoadingButton>

                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  onClick={() => router.push(paths.dashboard.proposals.templates.root)}
                >
                  Cancelar
                </Button>
              </Stack>
            </Card>

            {/* Variables Panel */}
            <Card>
              <CardHeader
                title="Variaveis Disponiveis"
                subheader="Clique para inserir no texto"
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

              <Box sx={{ p: 2, maxHeight: 400, overflowY: 'auto' }}>
                <Stack spacing={1}>
                  {currentCategoryVariables.map((variable) => (
                    <Paper
                      key={variable.key}
                      onClick={() => handleInsertVariable(variable)}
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
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Chip
                          size="small"
                          label={variable.key}
                          color="primary"
                          variant="soft"
                          sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                        />
                      </Stack>
                      <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>
                        {variable.label}
                      </Typography>
                      {variable.description && (
                        <Typography variant="caption" color="text.secondary">
                          {variable.description}
                        </Typography>
                      )}
                      {variable.example && (
                        <Typography
                          variant="caption"
                          sx={{ display: 'block', color: 'text.disabled', fontStyle: 'italic' }}
                        >
                          Ex: {variable.example}
                        </Typography>
                      )}
                    </Paper>
                  ))}
                </Stack>
              </Box>
            </Card>

            {/* Preview */}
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
                    '& .variable': {
                      bgcolor: 'primary.lighter',
                      color: 'primary.dark',
                      px: 0.5,
                      borderRadius: 0.5,
                    },
                  }}
                  dangerouslySetInnerHTML={{
                    __html: highlightVariables(content),
                  }}
                />
              </Box>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Form>
  );
}

// Helper function to highlight variables in preview
function highlightVariables(text: string): string {
  if (!text) return '';

  return text.replace(
    /\{\{[^}]+\}\}/g,
    (match) => `<span class="variable">${match}</span>`
  );
}

// Default template content
function getDefaultTemplate(): string {
  return `PROPOSTA COMERCIAL

A {{empresa.nome}}, inscrita no CNPJ {{empresa.cnpj}}, vem por meio desta apresentar proposta comercial para {{cliente.nome}}.

DATA: {{data.emissao}}
VALIDADE: {{data.validade}}
NUMERO: {{proposta.numero}}

---

CLIENTE
{{cliente.nome}}
{{cliente.documento}}
{{cliente.endereco}}
{{cliente.cidade}} - {{cliente.estado}}
Contato: {{cliente.contato}}
Email: {{cliente.email}}
Telefone: {{cliente.telefone}}

---

DESCRICAO
{{proposta.titulo}}

{{proposta.descricao}}

---

ITENS E VALORES

{{itens.tabela}}

SUBTOTAL: {{valor.subtotal}}
DESCONTO: {{valor.desconto}}
IMPOSTOS: {{valor.impostos}}
TOTAL: {{valor.total}}

Valor por extenso: {{valor.extenso}}

---

CONDICOES DE PAGAMENTO
{{pagamento.condicoes}}

---

VALIDADE
Esta proposta e valida por {{validade.dias}} a partir da data de emissao.

---

Atenciosamente,

{{empresa.nome}}
{{empresa.email}}
{{empresa.telefone}}`;
}
