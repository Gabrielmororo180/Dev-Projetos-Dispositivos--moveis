import { z } from 'zod';

import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/constants/categoryOptions';
import type { Category } from '@/types/finance';

const normalize = (name: string) => name.trim().toLocaleLowerCase('pt-BR');

// Recebe as categorias existentes para impedir nomes repetidos dentro do mesmo tipo.
// Na edição, ignoreId exclui a própria categoria da comparação.
export function createCategorySchema(existing: Category[], ignoreId?: number) {
  return z
    .object({
      nome: z
        .string()
        .trim()
        .min(2, 'Use pelo menos 2 letras.')
        .max(30, 'Use no máximo 30 caracteres.'),
      tipo: z.enum(['receita', 'despesa'], { error: 'Selecione o tipo.' }),
      icone: z.enum(CATEGORY_ICONS, { error: 'Selecione um ícone.' }),
      cor: z.enum(CATEGORY_COLORS, { error: 'Selecione uma cor.' }),
    })
    .superRefine((category, ctx) => {
      const duplicate = existing.some(
        (item) =>
          item.id !== ignoreId &&
          item.tipo === category.tipo &&
          normalize(item.nome) === normalize(category.nome),
      );
      if (duplicate) {
        ctx.addIssue({
          code: 'custom',
          path: ['nome'],
          message: 'Já existe uma categoria com este nome.',
        });
      }
    });
}

export type CategoryFormOutput = z.output<ReturnType<typeof createCategorySchema>>;
