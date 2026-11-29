import { getDatabase } from '@/database/client';
import type { Category, CategoryIcon, TransactionType } from '@/types/finance';

type CategoryRow = Omit<Category, 'icone'> & { icone: string };

export type NewCategory = Omit<Category, 'id'>;

export class CategoryInUseError extends Error {
  constructor() {
    super('A categoria possui transações e não pode ser excluída.');
    this.name = 'CategoryInUseError';
  }
}

const toCategory = (row: CategoryRow): Category => ({ ...row, icone: row.icone as CategoryIcon });

export const CategoryRepository = {
  async findAll(tipo?: TransactionType): Promise<Category[]> {
    const db = await getDatabase();
    const rows = tipo
      ? await db.getAllAsync<CategoryRow>(
          'SELECT id, nome, tipo, icone, cor FROM categoria WHERE tipo = ? ORDER BY nome',
          tipo,
        )
      : await db.getAllAsync<CategoryRow>(
          'SELECT id, nome, tipo, icone, cor FROM categoria ORDER BY id',
        );
    return rows.map(toCategory);
  },

  async findById(id: number): Promise<Category | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<CategoryRow>(
      'SELECT id, nome, tipo, icone, cor FROM categoria WHERE id = ?',
      id,
    );
    return row ? toCategory(row) : null;
  },

  async create(category: NewCategory): Promise<number> {
    const db = await getDatabase();
    const result = await db.runAsync(
      'INSERT INTO categoria (nome, tipo, icone, cor) VALUES (?, ?, ?, ?)',
      category.nome,
      category.tipo,
      category.icone,
      category.cor,
    );
    return result.lastInsertRowId;
  },

  async update(id: number, category: NewCategory): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE categoria SET nome = ?, tipo = ?, icone = ?, cor = ? WHERE id = ?',
      category.nome,
      category.tipo,
      category.icone,
      category.cor,
      id,
    );
  },

  async countTransactions(id: number): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM transacao WHERE categoria_id = ?',
      id,
    );
    return row?.total ?? 0;
  },

  // Checa antes para devolver um erro de domínio; a FK RESTRICT continua como segunda barreira.
  // As metas da categoria são removidas junto (ON DELETE CASCADE).
  async remove(id: number): Promise<void> {
    if ((await this.countTransactions(id)) > 0) throw new CategoryInUseError();
    const db = await getDatabase();
    await db.runAsync('DELETE FROM categoria WHERE id = ?', id);
  },
};
