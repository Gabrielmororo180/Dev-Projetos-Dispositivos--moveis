import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';

import { CategoryForm } from '@/components/CategoryForm';
import { EmptyState } from '@/components/EmptyState';
import { useCategory, useFinanceStore } from '@/store/useFinanceStore';
import { CategoryInUseError } from '@/repositories/CategoryRepository';
import { confirmDestructive, notify } from '@/utils/confirm';

export default function EditarCategoriaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const categoryId = Number(id);
  const category = useCategory(categoryId);
  const updateCategory = useFinanceStore((state) => state.updateCategory);
  const removeCategory = useFinanceStore((state) => state.removeCategory);
  const transactionCount = useFinanceStore(
    (state) => state.transactions.filter((t) => t.categoria_id === categoryId).length,
  );
  const budgetCount = useFinanceStore(
    (state) => state.budgets.filter((b) => b.categoria_id === categoryId).length,
  );

  if (!category) {
    return (
      <EmptyState title="Categoria não encontrada">
        <Link href="/categorias" className="font-semibold text-brand">
          Voltar para as categorias
        </Link>
      </EmptyState>
    );
  }

  const handleDelete = async () => {
    if (transactionCount > 0) {
      notify(
        'Não é possível excluir',
        `Há ${transactionCount} transação(ões) nesta categoria. Mova ou exclua essas transações antes.`,
      );
      return;
    }
    const confirmed = await confirmDestructive(
      'Excluir categoria',
      budgetCount > 0
        ? `"${category.nome}" e as metas dela serão excluídas e não poderão ser recuperadas.`
        : `"${category.nome}" será excluída e não poderá ser recuperada.`,
    );
    if (!confirmed) return;
    try {
      await removeCategory(category.id);
      if (router.canGoBack()) router.back();
      else router.replace('/categorias');
    } catch (error) {
      if (error instanceof CategoryInUseError) notify('Não é possível excluir', error.message);
      else throw error;
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="gap-4 p-4 pb-10" keyboardShouldPersistTaps="handled">
        <CategoryForm
          initialValues={{
            nome: category.nome,
            tipo: category.tipo,
            icone: category.icone,
            cor: category.cor,
          }}
          editingId={category.id}
          lockType={transactionCount > 0}
          submitLabel="Salvar alterações"
          onSubmit={async (changes) => {
            await updateCategory(category.id, changes);
            router.back();
          }}
          onCancel={() => router.back()}
        />
        <View>
          <Pressable
            onPress={handleDelete}
            accessibilityRole="button"
            className="items-center rounded-xl border border-expense py-4 active:bg-rose-50"
          >
            <Text className="text-base font-semibold text-expense">Excluir categoria</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
