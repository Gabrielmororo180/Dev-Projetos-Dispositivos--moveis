import { Link, router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';

import { BudgetForm } from '@/components/BudgetForm';
import { EmptyState } from '@/components/EmptyState';
import { useBudget, useCategory, useFinanceStore } from '@/store/useFinanceStore';
import { confirmDestructive } from '@/utils/confirm';

export default function EditarMetaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const budget = useBudget(Number(id));
  const category = useCategory(budget?.categoria_id);
  const updateBudget = useFinanceStore((state) => state.updateBudget);
  const removeBudget = useFinanceStore((state) => state.removeBudget);

  if (!budget || !category) {
    return (
      <EmptyState title="Meta não encontrada">
        <Link href="/metas" className="font-semibold text-brand">
          Voltar para as metas
        </Link>
      </EmptyState>
    );
  }

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/metas');
  };

  const handleDelete = async () => {
    const confirmed = await confirmDestructive(
      'Excluir meta',
      `A meta de "${category.nome}" será excluída e não poderá ser recuperada.`,
    );
    if (!confirmed) return;
    await removeBudget(budget.id);
    goBack();
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="gap-4 p-4 pb-10" keyboardShouldPersistTaps="handled">
        <BudgetForm
          initialValues={{
            categoria_id: budget.categoria_id,
            valor_limite: budget.valor_limite,
            mes_ano: budget.mes_ano,
          }}
          categories={[category]}
          editingId={budget.id}
          lockCategory
          submitLabel="Salvar alterações"
          onSubmit={async (changes) => {
            await updateBudget(budget.id, changes);
            goBack();
          }}
          onCancel={goBack}
        />
        <Pressable
          onPress={handleDelete}
          accessibilityRole="button"
          className="items-center rounded-xl border border-expense py-4 active:bg-rose-50"
        >
          <Text className="text-base font-semibold text-expense">Excluir meta</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
