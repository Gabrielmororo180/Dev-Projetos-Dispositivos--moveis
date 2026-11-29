import { getDatabase } from '@/database/client';
import type { Budget } from '@/types/finance';

export type NewBudget = Omit<Budget, 'id'>;

export interface BudgetWithSpent extends Budget {
  gasto: number;
}

export class DuplicateBudgetError extends Error {
  constructor() {
    super('Já existe uma meta para esta categoria neste mês.');
    this.name = 'DuplicateBudgetError';
  }
}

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

  async findByMonth(month: string): Promise<Budget[]> {
    const db = await getDatabase();
    return db.getAllAsync<Budget>(
      `SELECT ${COLUMNS} FROM meta WHERE mes_ano = ? ORDER BY id`,
      month,
    );
  },

  async findById(id: number): Promise<Budget | null> {
    const db = await getDatabase();
    return db.getFirstAsync<Budget>(`SELECT ${COLUMNS} FROM meta WHERE id = ?`, id);
  },

  // Metas do mês com o total de despesas da categoria no mesmo mês.
  async findByMonthWithSpent(month: string): Promise<BudgetWithSpent[]> {
    const db = await getDatabase();
    return db.getAllAsync<BudgetWithSpent>(
      `SELECT m.id, m.categoria_id, m.valor_limite, m.mes_ano,
              COALESCE((
                SELECT SUM(t.valor) FROM transacao t
                WHERE t.categoria_id = m.categoria_id
                  AND t.tipo = 'despesa'
                  AND substr(t.data, 1, 7) = m.mes_ano
              ), 0) AS gasto
       FROM meta m WHERE m.mes_ano = ? ORDER BY m.id`,
      month,
    );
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
