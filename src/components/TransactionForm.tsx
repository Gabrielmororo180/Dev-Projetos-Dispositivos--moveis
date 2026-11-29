import { useMemo, useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { z } from 'zod';

import { CategoryPicker } from '@/components/CategoryPicker';
import { FilterChips, type FilterOption } from '@/components/FilterChips';
import { FormField } from '@/components/FormField';
import { colors } from '@/constants/theme';
import {
  transactionFormSchema,
  type TransactionFormInput,
  type TransactionFormOutput,
} from '@/schemas/transaction';
import { useFinanceStore } from '@/store/useFinanceStore';
import type { TransactionType } from '@/types/finance';
import { maskBRDate } from '@/utils/date';
import { formatCurrency, parseCurrencyInput } from '@/utils/format';

const TYPE_OPTIONS: FilterOption<TransactionType>[] = [
  { value: 'despesa', label: 'Despesa' },
  { value: 'receita', label: 'Receita' },
];

const inputClassName = 'rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800';

type FormErrors = Partial<Record<keyof TransactionFormInput, string>>;

export interface TransactionFormValues {
  tipo: TransactionType;
  valor: number;
  descricao: string;
  categoria_id?: number;
  data: string; // DD/MM/AAAA
  pago: boolean;
  observacao: string;
}

interface TransactionFormProps {
  initialValues: TransactionFormValues;
  submitLabel: string;
  onSubmit: (transaction: TransactionFormOutput) => Promise<void>;
  onCancel: () => void;
}

export function TransactionForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const categories = useFinanceStore((state) => state.categories);

  const [tipo, setTipo] = useState(initialValues.tipo);
  const [valor, setValor] = useState(initialValues.valor);
  const [descricao, setDescricao] = useState(initialValues.descricao);
  const [categoriaId, setCategoriaId] = useState(initialValues.categoria_id);
  const [data, setData] = useState(initialValues.data);
  const [pago, setPago] = useState(initialValues.pago);
  const [observacao, setObservacao] = useState(initialValues.observacao);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const categoriesOfType = useMemo(
    () => categories.filter((category) => category.tipo === tipo),
    [categories, tipo],
  );

  const changeTipo = (value: TransactionType) => {
    setTipo(value);
    setCategoriaId(undefined);
  };

  const handleSubmit = async () => {
    const result = transactionFormSchema.safeParse({
      tipo,
      valor,
      descricao,
      categoria_id: categoriaId,
      data,
      pago,
      observacao,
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

  const isIncome = tipo === 'receita';

  return (
    <View className="gap-5">
      <FilterChips options={TYPE_OPTIONS} selected={tipo} onChange={changeTipo} />

      <FormField label={isIncome ? 'Valor da receita' : 'Valor da despesa'} error={errors.valor}>
        <TextInput
          value={formatCurrency(valor)}
          onChangeText={(text) => setValor(parseCurrencyInput(text))}
          keyboardType="number-pad"
          className={`rounded-xl border border-slate-200 bg-white px-4 py-3 text-2xl font-bold ${
            isIncome ? 'text-income' : 'text-expense'
          }`}
        />
      </FormField>

      <FormField label="Descrição" error={errors.descricao}>
        <TextInput
          value={descricao}
          onChangeText={setDescricao}
          placeholder={isIncome ? 'Ex: Salário' : 'Ex: Supermercado'}
          placeholderTextColor={colors.textMuted}
          className={inputClassName}
        />
      </FormField>

      <FormField label="Categoria" error={errors.categoria_id}>
        <CategoryPicker
          categories={categoriesOfType}
          selectedId={categoriaId}
          onSelect={setCategoriaId}
        />
      </FormField>

      <FormField label="Data" error={errors.data} hint="Formato DD/MM/AAAA">
        <TextInput
          value={data}
          onChangeText={(text) => setData(maskBRDate(text))}
          keyboardType="number-pad"
          maxLength={10}
          className={inputClassName}
        />
      </FormField>

      <View className="flex-row items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
        <View className="flex-1 pr-3">
          <Text className="font-medium text-slate-800">
            {isIncome ? 'Já foi recebido?' : 'Já está pago?'}
          </Text>
          <Text className="text-xs text-slate-400">
            {pago ? 'Entra no saldo imediatamente' : 'Fica como pendente'}
          </Text>
        </View>
        <Switch
          value={pago}
          onValueChange={setPago}
          trackColor={{ true: colors.brand, false: colors.border }}
          thumbColor={colors.surface}
        />
      </View>

      <FormField label="Observação (opcional)" error={errors.observacao}>
        <TextInput
          value={observacao}
          onChangeText={setObservacao}
          placeholder="Detalhes adicionais"
          placeholderTextColor={colors.textMuted}
          multiline
          className={`${inputClassName} min-h-20`}
          textAlignVertical="top"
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
