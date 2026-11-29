import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

import { BudgetForm } from '@/components/BudgetForm';
import { EmptyState } from '@/components/EmptyState';
import { useFinanceStore } from '@/store/useFinanceStore';
import { currentMonth } from '@/utils/date';

export default function NovaMetaScreen() {
  const params = useLocalSearchParams<{ mes?: string }>();
  const month = params.mes ?? currentMonth();
  const categories = useFinanceStore((state) => state.categories);
  const budgets = useFinanceStore((state) => state.budgets);
  const addBudget = useFinanceStore((state) => state.addBudget);

  // Só categorias de despesa que ainda não têm meta no mês.
  const available = useMemo(() => {
    const used = new Set(budgets.filter((b) => b.mes_ano === month).map((b) => b.categoria_id));
    return categories.filter((c) => c.tipo === 'despesa' && !used.has(c.id));
  }, [categories, budgets, month]);

  if (available.length === 0) {
    return <EmptyState title="Todas as categorias de despesa já têm meta neste mês" />;
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="p-4 pb-10" keyboardShouldPersistTaps="handled">
        <BudgetForm
          initialValues={{ valor_limite: 0, mes_ano: month }}
          categories={available}
          submitLabel="Criar meta"
          onSubmit={async (budget) => {
            await addBudget(budget);
            router.back();
          }}
          onCancel={() => router.back()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
