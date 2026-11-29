import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { z } from 'zod';

import { CategoryPicker } from '@/components/CategoryPicker';
import { FormField } from '@/components/FormField';
import { createBudgetSchema, type BudgetFormOutput } from '@/schemas/budget';
import { useFinanceStore } from '@/store/useFinanceStore';
import type { Category } from '@/types/finance';
import { formatMonthLabel } from '@/utils/date';
import { formatCurrency, parseCurrencyInput } from '@/utils/format';

type FormErrors = Partial<Record<'categoria_id' | 'valor_limite' | 'mes_ano', string>>;

export interface BudgetFormValues {
  categoria_id?: number;
  valor_limite: number;
  mes_ano: string;
}

interface BudgetFormProps {
  initialValues: BudgetFormValues;
  // Categorias oferecidas no seletor; na edição a categoria fica fixa.
  categories: Category[];
  // Id da meta em edição, para não acusar duplicidade com ela mesma.
  editingId?: number;
  lockCategory?: boolean;
  submitLabel: string;
  onSubmit: (budget: BudgetFormOutput) => Promise<void>;
  onCancel: () => void;
}

export function BudgetForm({
  initialValues,
  categories,
  editingId,
  lockCategory = false,
  submitLabel,
  onSubmit,
  onCancel,
}: BudgetFormProps) {
  const allCategories = useFinanceStore((state) => state.categories);
  const budgets = useFinanceStore((state) => state.budgets);

  const [categoriaId, setCategoriaId] = useState(initialValues.categoria_id);
  const [valor, setValor] = useState(initialValues.valor_limite);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const result = createBudgetSchema(budgets, allCategories, editingId).safeParse({
      categoria_id: categoriaId,
      valor_limite: valor,
      mes_ano: initialValues.mes_ano,
    });

    if (!result.success) {
      const fieldErrors = z.flattenError(result.error).fieldErrors;
      setErrors(
        Object.fromEntries(
          Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
        ) as FormErrors,
      );
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit(result.data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="gap-5">
      <FormField label="Mês">
        <Text className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500">
          {formatMonthLabel(initialValues.mes_ano)}
        </Text>
      </FormField>

      <FormField label="Categoria" error={errors.categoria_id ?? errors.mes_ano}>
        <CategoryPicker
          categories={categories}
          selectedId={categoriaId}
          onSelect={lockCategory ? () => {} : setCategoriaId}
        />
      </FormField>

      <FormField label="Limite de gastos" error={errors.valor_limite}>
        <TextInput
          value={formatCurrency(valor)}
          onChangeText={(text) => setValor(parseCurrencyInput(text))}
          keyboardType="number-pad"
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-2xl font-bold text-slate-800"
        />
      </FormField>

      <View className="gap-3">
        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          className="items-center rounded-xl bg-brand py-4 active:bg-brand-dark disabled:opacity-60"
        >
          <Text className="text-base font-semibold text-white">{submitLabel}</Text>
        </Pressable>
        <Pressable onPress={onCancel} accessibilityRole="button" className="items-center py-2">
          <Text className="font-medium text-slate-500">Cancelar</Text>
        </Pressable>
      </View>
    </View>
  );
}
