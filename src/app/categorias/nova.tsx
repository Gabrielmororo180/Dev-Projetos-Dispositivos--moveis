import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

import { CategoryForm } from '@/components/CategoryForm';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/constants/categoryOptions';
import { useFinanceStore } from '@/store/useFinanceStore';

export default function NovaCategoriaScreen() {
  const addCategory = useFinanceStore((state) => state.addCategory);

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="p-4 pb-10" keyboardShouldPersistTaps="handled">
        <CategoryForm
          initialValues={{
            nome: '',
            tipo: 'despesa',
            icone: CATEGORY_ICONS[0],
            cor: CATEGORY_COLORS[0],
          }}
          submitLabel="Criar categoria"
          onSubmit={async (category) => {
            await addCategory(category);
            router.back();
          }}
          onCancel={() => router.back()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
