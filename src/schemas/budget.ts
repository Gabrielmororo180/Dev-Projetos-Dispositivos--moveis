import { z } from 'zod';

import type { Budget, Category } from '@/types/finance';

// Recebe o estado atual para validar as regras que dependem de outras entidades:
// a categoria precisa existir e ser de despesa, e só há uma meta por categoria em cada mês.
// Na edição, ignoreId exclui a própria meta da checagem de duplicidade.
export function createBudgetSchema(budgets: Budget[], categories: Category[], ignoreId?: number) {
  return z
    .object({
      categoria_id: z
        .number({ error: 'Selecione uma categoria.' })
        .int('Selecione uma categoria.')
        .positive('Selecione uma categoria.'),
      valor_limite: z
        .number({ error: 'Informe um valor válido.' })
        .positive('Informe um limite maior que zero.')
        .max(999_999_999.99, 'Valor acima do limite permitido.'),
      mes_ano: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Mês inválido.'),
    })
    .superRefine((budget, ctx) => {
      const category = categories.find((item) => item.id === budget.categoria_id);
      if (!category || category.tipo !== 'despesa') {
        ctx.addIssue({
          code: 'custom',
          path: ['categoria_id'],
          message: 'Escolha uma categoria de despesa.',
        });
        return;
      }
      const duplicate = budgets.some(
        (item) =>
          item.id !== ignoreId &&
          item.categoria_id === budget.categoria_id &&
          item.mes_ano === budget.mes_ano,
      );
      if (duplicate) {
        ctx.addIssue({
          code: 'custom',
          path: ['categoria_id'],
          message: 'Já existe uma meta para esta categoria neste mês.',
        });
      }
    });
}

export type BudgetFormOutput = z.output<ReturnType<typeof createBudgetSchema>>;
