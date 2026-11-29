import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BudgetProgress, levelStyles } from '@/components/BudgetProgress';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { MonthSwitcher } from '@/components/MonthSwitcher';
import { ProgressBar } from '@/components/ProgressBar';
import { useBudgetsProgress } from '@/store/useFinanceStore';
import { currentMonth } from '@/utils/date';
import { getBudgetLevel, getBudgetTotals } from '@/utils/finance';
import { formatCurrency, formatPercent } from '@/utils/format';

export default function MetasScreen() {
  const [month, setMonth] = useState(currentMonth());
  const progress = useBudgetsProgress(month);
  const totals = useMemo(() => getBudgetTotals(progress), [progress]);

  return (
    <ScrollView contentContainerClassName="gap-4 p-4 pb-8">
      <MonthSwitcher month={month} onChange={setMonth} />

      <View className="flex-row gap-3">
        <Pressable
          onPress={() => router.push({ pathname: '/meta/nova', params: { mes: month } })}
          accessibilityRole="button"
          className="flex-1 items-center rounded-xl bg-brand py-3 active:bg-brand-dark"
        >
          <Text className="text-base font-semibold text-white">Nova meta</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/categorias')}
          accessibilityRole="button"
          className="items-center rounded-xl border border-slate-200 bg-white px-4 py-3 active:bg-slate-50"
        >
          <Text className="text-base font-medium text-brand">Categorias</Text>
        </Pressable>
      </View>

      <Card>
        <Text className="text-sm text-slate-500">Orçamento total previsto</Text>
        <Text className="mt-1 text-2xl font-bold text-slate-800">
          {formatPercent(totals.percentual)} consumido
        </Text>
        <View className="my-3">
          <ProgressBar
            progress={totals.percentual}
            barClassName={levelStyles[getBudgetLevel(totals.percentual)].bar}
          />
        </View>
        <Text className="text-sm text-slate-500">
          {formatCurrency(totals.gasto)} de {formatCurrency(totals.limite)}
        </Text>
      </Card>

      <Card>
        <Card.Header title="Categorias com limite" />
        <Card.Body>
          {progress.length === 0 ? (
            <EmptyState title="Nenhuma meta definida para este mês" />
          ) : (
            progress.map((item) => (
              <Pressable
                key={item.budget.id}
                onPress={() =>
                  router.push({
                    pathname: '/meta/editar/[id]',
                    params: { id: String(item.budget.id) },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Editar meta de ${item.category.nome}`}
              >
                <BudgetProgress
                  title={item.category.nome}
                  spent={item.gasto}
                  limit={item.budget.valor_limite}
                  category={item.category}
                />
              </Pressable>
            ))
          )}
        </Card.Body>
        <Card.Footer>
          <Text className="text-xs text-slate-400">
            Verde até 79%, amarelo de 80% a 99% e vermelho a partir de 100% do limite. Toque em uma
            meta para editar.
          </Text>
        </Card.Footer>
      </Card>
    </ScrollView>
  );
}
