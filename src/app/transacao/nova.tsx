import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

import { TransactionForm } from '@/components/TransactionForm';
import { useFinanceStore } from '@/store/useFinanceStore';
import { formatBRDate, toISODate } from '@/utils/date';

export default function NovaTransacaoScreen() {
  const params = useLocalSearchParams<{ tipo?: string }>();
  const addTransaction = useFinanceStore((state) => state.addTransaction);

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="p-4 pb-10" keyboardShouldPersistTaps="handled">
        <TransactionForm
          initialValues={{
            tipo: params.tipo === 'receita' ? 'receita' : 'despesa',
            valor: 0,
            descricao: '',
            data: formatBRDate(toISODate(new Date())),
            pago: true,
            observacao: '',
          }}
          submitLabel="Confirmar lançamento"
          onSubmit={async (transaction) => {
            await addTransaction(transaction);
            router.back();
          }}
          onCancel={() => router.back()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
