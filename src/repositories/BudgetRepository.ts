import { getDatabase } from '@/database/client';
import { DuplicateBudgetError } from '@/types/errors';
import type { Budget } from '@/types/finance';

export type NewBudget = Omit<Budget, 'id'>;

const COLUMNS = 'id, categoria_id, valor_limite, mes_ano';

// A mensagem do erro de UNIQUE varia entre plataformas (na web vem genérica),
// então a duplicidade é checada antes; o UNIQUE do banco fica como garantia final.
async function assertUnique(budget: NewBudget, ignoreId = 0) {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM meta WHERE categoria_id = ? AND mes_ano = ? AND id <> ?',
    budget.categoria_id,
    budget.mes_ano,
    ignoreId,
  );
  if (row) throw new DuplicateBudgetError();
}

export const BudgetRepository = {
  async findAll(): Promise<Budget[]> {
    const db = await getDatabase();
    return db.getAllAsync<Budget>(`SELECT ${COLUMNS} FROM meta ORDER BY mes_ano DESC, id`);
  },

  async findById(id: number): Promise<Budget | null> {
    const db = await getDatabase();
    return db.getFirstAsync<Budget>(`SELECT ${COLUMNS} FROM meta WHERE id = ?`, id);
  },

  async create(budget: NewBudget): Promise<number> {
    await assertUnique(budget);
    const db = await getDatabase();
    const result = await db.runAsync(
      'INSERT INTO meta (categoria_id, valor_limite, mes_ano) VALUES (?, ?, ?)',
      budget.categoria_id,
      budget.valor_limite,
      budget.mes_ano,
    );
    return result.lastInsertRowId;
  },

  async update(id: number, budget: NewBudget): Promise<void> {
    await assertUnique(budget, id);
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE meta SET categoria_id = ?, valor_limite = ?, mes_ano = ? WHERE id = ?',
      budget.categoria_id,
      budget.valor_limite,
      budget.mes_ano,
      id,
    );
  },

  async remove(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM meta WHERE id = ?', id);
  },
};
