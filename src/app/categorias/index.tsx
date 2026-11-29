import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { CategoryIcon } from '@/components/CategoryIcon';
import { EmptyState } from '@/components/EmptyState';
import { useFinanceStore } from '@/store/useFinanceStore';
import type { Category, TransactionType } from '@/types/finance';

const GROUPS: { tipo: TransactionType; title: string }[] = [
  { tipo: 'despesa', title: 'Despesas' },
  { tipo: 'receita', title: 'Receitas' },
];

function CategoryRow({ category }: { category: Category }) {
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: '/categorias/editar/[id]', params: { id: String(category.id) } })
      }
      accessibilityRole="button"
      className="flex-row items-center gap-3 border-b border-slate-100 py-3 active:bg-slate-50"
    >
      <CategoryIcon icon={category.icone} color={category.cor} size="sm" />
      <Text className="flex-1 font-medium text-slate-800">{category.nome}</Text>
      <Text className="text-sm text-slate-400">Editar</Text>
    </Pressable>
  );
}

export default function CategoriasScreen() {
  const categories = useFinanceStore((state) => state.categories);

  return (
    <ScrollView contentContainerClassName="gap-4 p-4 pb-8">
      <Pressable
        onPress={() => router.push('/categorias/nova')}
        accessibilityRole="button"
        className="items-center rounded-xl bg-brand py-4 active:bg-brand-dark"
      >
        <Text className="text-base font-semibold text-white">Nova categoria</Text>
      </Pressable>

      {GROUPS.map(({ tipo, title }) => {
        const items = categories.filter((category) => category.tipo === tipo);
        return (
          <Card key={tipo}>
            <Card.Header title={title} />
            <Card.Body>
              {items.length === 0 ? (
                <EmptyState title={`Nenhuma categoria de ${title.toLowerCase()}`} />
              ) : (
                <View>
                  {items.map((category) => (
                    <CategoryRow key={category.id} category={category} />
                  ))}
                </View>
              )}
            </Card.Body>
          </Card>
        );
      })}
    </ScrollView>
  );
}
