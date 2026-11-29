import { useMemo } from 'react';
import { create } from 'zustand';

import { BudgetRepository, type NewBudget } from '@/repositories/BudgetRepository';
import { CategoryRepository, type NewCategory } from '@/repositories/CategoryRepository';
import { TransactionRepository, type NewTransaction } from '@/repositories/TransactionRepository';
import { transactionSchema } from '@/schemas/transaction';
import type { Budget, Category, Transaction, TransactionFilter } from '@/types/finance';
import { currentMonth } from '@/utils/date';
import {
  getBalance,
  getBudgetsProgress,
  getExpensesByCategory,
  getMonthSummary,
  sortByDateDesc,
} from '@/utils/finance';

interface FinanceState {
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  // Resultado do Extrato: filtro e busca (LIKE) são resolvidos pelo banco.
  filteredTransactions: Transaction[];
  filter: TransactionFilter;
  search: string;
  load: () => Promise<void>;
  addTransaction: (transaction: NewTransaction) => Promise<void>;
  updateTransaction: (id: number, transaction: NewTransaction) => Promise<void>;
  removeTransaction: (id: number) => Promise<void>;
  addCategory: (category: NewCategory) => Promise<void>;
  updateCategory: (id: number, category: NewCategory) => Promise<void>;
  removeCategory: (id: number) => Promise<void>;
  addBudget: (budget: NewBudget) => Promise<void>;
  updateBudget: (id: number, budget: NewBudget) => Promise<void>;
  removeBudget: (id: number) => Promise<void>;
  setFilter: (filter: TransactionFilter) => Promise<void>;
  setSearch: (search: string) => Promise<void>;
}

// Descarta respostas antigas quando o usuário digita mais rápido que o banco responde.
let filterRequestId = 0;

// Estado global do app. O SQLite é a fonte da verdade e o store funciona como cache:
// as ações gravam pelos repositories e recarregam o estado, e as telas só leem daqui.
export const useFinanceStore = create<FinanceState>()((set, get) => {
  const reloadFiltered = async () => {
    const requestId = ++filterRequestId;
    const { filter, search } = get();
    const filteredTransactions = await TransactionRepository.findAll({ filter, search });
    if (requestId === filterRequestId) set({ filteredTransactions });
  };

  const reloadTransactions = async () => {
    set({ transactions: await TransactionRepository.findAll() });
    await reloadFiltered();
  };

  const reloadCategories = async () => {
    const [categories, budgets] = await Promise.all([
      CategoryRepository.findAll(),
      BudgetRepository.findAll(),
    ]);
    set({ categories, budgets });
  };

  const reloadBudgets = async () => {
    set({ budgets: await BudgetRepository.findAll() });
  };

  return {
    categories: [],
    transactions: [],
    budgets: [],
    filteredTransactions: [],
    filter: 'todas',
    search: '',
    load: async () => {
      const [categories, transactions, budgets] = await Promise.all([
        CategoryRepository.findAll(),
        TransactionRepository.findAll(),
        BudgetRepository.findAll(),
      ]);
      set({ categories, transactions, budgets });
      await reloadFiltered();
    },
    addTransaction: async (transaction) => {
      // Segunda barreira: o que chega ao banco passa pelo mesmo schema do formulário.
      await TransactionRepository.create(transactionSchema.parse(transaction) as NewTransaction);
      await reloadTransactions();
    },
    updateTransaction: async (id, transaction) => {
      await TransactionRepository.update(
        id,
        transactionSchema.parse(transaction) as NewTransaction,
      );
      await reloadTransactions();
    },
    removeTransaction: async (id) => {
      await TransactionRepository.remove(id);
      await reloadTransactions();
    },
    addCategory: async (category) => {
      await CategoryRepository.create(category);
      await reloadCategories();
    },
    updateCategory: async (id, category) => {
      await CategoryRepository.update(id, category);
      await reloadCategories();
    },
    addBudget: async (budget) => {
      await BudgetRepository.create(budget);
      await reloadBudgets();
    },
    updateBudget: async (id, budget) => {
      await BudgetRepository.update(id, budget);
      await reloadBudgets();
    },
    removeBudget: async (id) => {
      await BudgetRepository.remove(id);
      await reloadBudgets();
    },
    // Lança CategoryInUseError se houver transações; as metas da categoria saem junto (CASCADE).
    removeCategory: async (id) => {
      await CategoryRepository.remove(id);
      await reloadCategories();
    },
    setFilter: async (filter) => {
      set({ filter });
      await reloadFiltered();
    },
    setSearch: async (search) => {
      set({ search });
      await reloadFiltered();
    },
  };
});

// Hooks derivados: as telas consomem estes seletores em vez de calcular nos componentes.

export function useBalance() {
  const transactions = useFinanceStore((state) => state.transactions);
  return useMemo(() => getBalance(transactions), [transactions]);
}

export function useMonthSummary(month = currentMonth()) {
  const transactions = useFinanceStore((state) => state.transactions);
  return useMemo(() => getMonthSummary(transactions, month), [transactions, month]);
}

export function useRecentTransactions(limit = 5) {
  const transactions = useFinanceStore((state) => state.transactions);
  return useMemo(() => sortByDateDesc(transactions).slice(0, limit), [transactions, limit]);
}

export function useFilteredTransactions() {
  return useFinanceStore((state) => state.filteredTransactions);
}

export function useTransaction(id: number) {
  return useFinanceStore((state) => state.transactions.find((t) => t.id === id));
}

export function useCategoriesById() {
  const categories = useFinanceStore((state) => state.categories);
  return useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
}

export function useBudget(id: number) {
  return useFinanceStore((state) => state.budgets.find((b) => b.id === id));
}

export function useCategory(id: number | undefined) {
  return useFinanceStore((state) => state.categories.find((c) => c.id === id));
}

export function useBudgetsProgress(month = currentMonth()) {
  const budgets = useFinanceStore((state) => state.budgets);
  const categories = useFinanceStore((state) => state.categories);
  const transactions = useFinanceStore((state) => state.transactions);
  return useMemo(
    () => getBudgetsProgress(budgets, categories, transactions, month),
    [budgets, categories, transactions, month],
  );
}

export function useExpensesByCategory(month = currentMonth()) {
  const categories = useFinanceStore((state) => state.categories);
  const transactions = useFinanceStore((state) => state.transactions);
  return useMemo(
    () => getExpensesByCategory(transactions, categories, month),
    [transactions, categories, month],
  );
}
