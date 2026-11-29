import { getDatabase } from '@/database/client';
import type { Transaction, TransactionFilter } from '@/types/finance';

export type NewTransaction = Omit<Transaction, 'id'>;

export interface TransactionQuery {
  filter?: TransactionFilter;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface MonthTotals {
  receitas: number;
  despesas: number;
}

const COLUMNS = 'id, descricao, valor, data, tipo, categoria_id, status, observacao';

// Evita que %, _ e \ digitados na busca virem curingas do LIKE.
const escapeLike = (term: string) => term.replace(/[\\%_]/g, (char) => `\\${char}`);

export const TransactionRepository = {
  // Ordenação igual à de sortByDateDesc: data decrescente e id decrescente.
  async findAll({
    filter = 'todas',
    search = '',
    limit,
    offset = 0,
  }: TransactionQuery = {}): Promise<Transaction[]> {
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
    const paging = limit === undefined ? '' : 'LIMIT ? OFFSET ?';
    if (limit !== undefined) params.push(limit, offset);

    return db.getAllAsync<Transaction>(
      `SELECT ${COLUMNS} FROM transacao ${where} ORDER BY data DESC, id DESC ${paging}`,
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

  // Saldo considera apenas o que já foi pago ou recebido.
  async getBalance(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ saldo: number | null }>(
      `SELECT SUM(CASE tipo WHEN 'receita' THEN valor ELSE -valor END) AS saldo
       FROM transacao WHERE status = 'pago'`,
    );
    return row?.saldo ?? 0;
  },

  // month no formato YYYY-MM.
  async getMonthTotals(month: string): Promise<MonthTotals> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ receitas: number | null; despesas: number | null }>(
      `SELECT
         SUM(CASE WHEN tipo = 'receita' THEN valor END) AS receitas,
         SUM(CASE WHEN tipo = 'despesa' THEN valor END) AS despesas
       FROM transacao WHERE substr(data, 1, 7) = ?`,
      month,
    );
    return { receitas: row?.receitas ?? 0, despesas: row?.despesas ?? 0 };
  },
};
