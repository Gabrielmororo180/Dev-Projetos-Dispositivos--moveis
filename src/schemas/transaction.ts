import { z } from 'zod';

import { parseBRDate } from '@/utils/date';

const MAX_VALUE = 999_999_999.99;

const typeSchema = z.enum(['receita', 'despesa'], { error: 'Selecione o tipo.' });

// Formato gravado no banco (DER). Também usado pelo store antes de chamar o repository.
export const transactionSchema = z.object({
  descricao: z
    .string()
    .trim()
    .min(3, 'Descreva com pelo menos 3 letras.')
    .max(60, 'Use no máximo 60 caracteres.'),
  valor: z
    .number({ error: 'Informe um valor válido.' })
    .positive('Informe um valor maior que zero.')
    .max(MAX_VALUE, 'Valor acima do limite permitido.'),
  data: z.iso.date({ error: 'Use uma data válida no formato DD/MM/AAAA.' }),
  tipo: typeSchema,
  categoria_id: z
    .number({ error: 'Selecione uma categoria.' })
    .int('Selecione uma categoria.')
    .positive('Selecione uma categoria.'),
  status: z.enum(['pago', 'pendente']),
  observacao: z.string().trim().max(200, 'Use no máximo 200 caracteres.').nullish(),
});

// Valores como o formulário os mantém: data em DD/MM/AAAA, categoria opcional e switch booleano.
// A saída já é convertida para o formato do banco.
export const transactionFormSchema = z
  .object({
    descricao: transactionSchema.shape.descricao,
    valor: transactionSchema.shape.valor,
    data: z.string().transform((text, ctx) => {
      const iso = parseBRDate(text);
      if (!iso) {
        ctx.issues.push({
          code: 'custom',
          input: text,
          message: 'Use uma data válida no formato DD/MM/AAAA.',
        });
        return z.NEVER;
      }
      return iso;
    }),
    tipo: typeSchema,
    categoria_id: transactionSchema.shape.categoria_id,
    pago: z.boolean(),
    observacao: transactionSchema.shape.observacao,
  })
  .transform(({ pago, observacao, ...rest }) => ({
    ...rest,
    status: pago ? ('pago' as const) : ('pendente' as const),
    observacao: observacao?.trim() ? observacao.trim() : null,
  }));

export type TransactionFormInput = z.input<typeof transactionFormSchema>;
export type TransactionFormOutput = z.output<typeof transactionFormSchema>;
