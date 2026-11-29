import { Link, router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { TransactionForm } from '@/components/TransactionForm';
import { useFinanceStore, useTransaction } from '@/store/useFinanceStore';
import { formatBRDate } from '@/utils/date';

export default function EditarTransacaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const transaction = useTransaction(Number(id));
  const updateTransaction = useFinanceStore((state) => state.updateTransaction);

  if (!transaction) {
    return (
      <EmptyState title="Transação não encontrada">
        <Link href="/extrato" className="font-semibold text-brand">
          Voltar para o extrato
        </Link>
      </EmptyState>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="p-4 pb-10" keyboardShouldPersistTaps="handled">
        <TransactionForm
          initialValues={{
            tipo: transaction.tipo,
            valor: transaction.valor,
            descricao: transaction.descricao,
            categoria_id: transaction.categoria_id,
            data: formatBRDate(transaction.data),
            pago: transaction.status === 'pago',
            observacao: transaction.observacao ?? '',
          }}
          submitLabel="Salvar alterações"
          onSubmit={async (changes) => {
            await updateTransaction(transaction.id, changes);
            router.back();
          }}
          onCancel={() => router.back()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
