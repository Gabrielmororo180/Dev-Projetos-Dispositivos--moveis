import { getDatabase } from '@/database/client';
import type { Transaction, TransactionFilter } from '@/types/finance';

export type NewTransaction = Omit<Transaction, 'id'>;

export interface TransactionQuery {
  filter?: TransactionFilter;
  search?: string;
}

const COLUMNS = 'id, descricao, valor, data, tipo, categoria_id, status, observacao';

// Evita que %, _ e \ digitados na busca virem curingas do LIKE.
const escapeLike = (term: string) => term.replace(/[\\%_]/g, (char) => `\\${char}`);

export const TransactionRepository = {
  // Ordenação igual à de sortByDateDesc: data decrescente e id decrescente.
  async findAll({ filter = 'todas', search = '' }: TransactionQuery = {}): Promise<Transaction[]> {
    const db = await getDatabase();
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (filter !== 'todas') {
      conditions.push('tipo = ?');
      params.push(filter);
    }
    const term = search.trim();
    if (term) {
      conditions.push("descricao LIKE ? ESCAPE '\\'");
      params.push(`%${escapeLike(term)}%`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    return db.getAllAsync<Transaction>(
      `SELECT ${COLUMNS} FROM transacao ${where} ORDER BY data DESC, id DESC`,
      params,
    );
  },

  async findById(id: number): Promise<Transaction | null> {
    const db = await getDatabase();
    return db.getFirstAsync<Transaction>(`SELECT ${COLUMNS} FROM transacao WHERE id = ?`, id);
  },

  async create(transaction: NewTransaction): Promise<number> {
    const db = await getDatabase();
    const result = await db.runAsync(
      `INSERT INTO transacao (descricao, valor, data, tipo, categoria_id, status, observacao)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      transaction.descricao,
      transaction.valor,
      transaction.data,
      transaction.tipo,
      transaction.categoria_id,
      transaction.status,
      transaction.observacao ?? null,
    );
    return result.lastInsertRowId;
  },

  async update(id: number, transaction: NewTransaction): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE transacao
       SET descricao = ?, valor = ?, data = ?, tipo = ?, categoria_id = ?, status = ?, observacao = ?
       WHERE id = ?`,
      transaction.descricao,
      transaction.valor,
      transaction.data,
      transaction.tipo,
      transaction.categoria_id,
      transaction.status,
      transaction.observacao ?? null,
      id,
    );
  },

  async remove(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM transacao WHERE id = ?', id);
  },
};
