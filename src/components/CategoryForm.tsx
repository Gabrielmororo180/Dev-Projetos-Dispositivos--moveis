import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { z } from 'zod';

import { CategoryIcon } from '@/components/CategoryIcon';
import { FilterChips, type FilterOption } from '@/components/FilterChips';
import { FormField } from '@/components/FormField';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/constants/categoryOptions';
import { colors } from '@/constants/theme';
import { createCategorySchema, type CategoryFormOutput } from '@/schemas/category';
import { useFinanceStore } from '@/store/useFinanceStore';
import type { CategoryIcon as CategoryIconName, TransactionType } from '@/types/finance';

const TYPE_OPTIONS: FilterOption<TransactionType>[] = [
  { value: 'despesa', label: 'Despesa' },
  { value: 'receita', label: 'Receita' },
];

type FormErrors = Partial<Record<'nome' | 'tipo' | 'icone' | 'cor', string>>;

export interface CategoryFormValues {
  nome: string;
  tipo: TransactionType;
  icone: CategoryIconName;
  cor: string;
}

interface CategoryFormProps {
  initialValues: CategoryFormValues;
  // Id da categoria em edição, para não acusar duplicidade com ela mesma.
  editingId?: number;
  // Quando a categoria já tem transações, mudar o tipo deixaria os dados inconsistentes.
  lockType?: boolean;
  submitLabel: string;
  onSubmit: (category: CategoryFormOutput) => Promise<void>;
  onCancel: () => void;
}

export function CategoryForm({
  initialValues,
  editingId,
  lockType = false,
  submitLabel,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const categories = useFinanceStore((state) => state.categories);

  const [nome, setNome] = useState(initialValues.nome);
  const [tipo, setTipo] = useState(initialValues.tipo);
  const [icone, setIcone] = useState(initialValues.icone);
  const [cor, setCor] = useState(initialValues.cor);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const result = createCategorySchema(categories, editingId).safeParse({
      nome,
      tipo,
      icone,
      cor,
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
      <View className="items-center gap-2 py-2">
        <CategoryIcon icon={icone} color={cor} />
        <Text className="font-semibold text-slate-800">{nome.trim() || 'Nova categoria'}</Text>
      </View>

      <FormField
        label="Tipo"
        hint={lockType ? 'O tipo não pode mudar porque há transações nesta categoria.' : undefined}
      >
        {lockType ? (
          <Text className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500">
            {tipo === 'receita' ? 'Receita' : 'Despesa'}
          </Text>
        ) : (
          <FilterChips options={TYPE_OPTIONS} selected={tipo} onChange={setTipo} />
        )}
      </FormField>

      <FormField label="Nome" error={errors.nome}>
        <TextInput
          value={nome}
          onChangeText={setNome}
          placeholder="Ex: Pets"
          placeholderTextColor={colors.textMuted}
          maxLength={30}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800"
        />
      </FormField>

      <FormField label="Cor" error={errors.cor}>
        <View className="flex-row flex-wrap gap-3">
          {CATEGORY_COLORS.map((color) => (
            <Pressable
              key={color}
              onPress={() => setCor(color)}
              accessibilityRole="button"
              accessibilityLabel={`Cor ${color}`}
              accessibilityState={{ selected: color === cor }}
              className={`h-10 w-10 items-center justify-center rounded-full border-2 ${
                color === cor ? 'border-slate-800' : 'border-transparent'
              }`}
              style={{ backgroundColor: color }}
            >
              {color === cor && <Ionicons name="checkmark" size={20} color="#ffffff" />}
            </Pressable>
          ))}
        </View>
      </FormField>

      <FormField label="Ícone" error={errors.icone}>
        <View className="flex-row flex-wrap gap-3">
          {CATEGORY_ICONS.map((name) => {
            const selected = name === icone;
            return (
              <Pressable
                key={name}
                onPress={() => setIcone(name)}
                accessibilityRole="button"
                accessibilityLabel={`Ícone ${name}`}
                accessibilityState={{ selected }}
                className={`h-11 w-11 items-center justify-center rounded-xl border ${
                  selected ? 'border-brand bg-brand-light' : 'border-slate-200 bg-white'
                }`}
              >
                <Ionicons
                  name={name}
                  size={22}
                  color={selected ? colors.brand : colors.textMuted}
                />
              </Pressable>
            );
          })}
        </View>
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
