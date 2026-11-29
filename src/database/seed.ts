import type { SQLiteDatabase } from 'expo-sqlite';

import { budgetsMock } from '@/database/seed-data/budgets';
import { categoriesMock } from '@/database/seed-data/categories';
import { transactionsMock } from '@/database/seed-data/transactions';

// As categorias padrão mantêm os ids fixos porque as transações de demonstração apontam para eles.
export async function seedDefaultCategories(db: SQLiteDatabase) {
  const statement = await db.prepareAsync(
    'INSERT INTO categoria (id, nome, tipo, icone, cor) VALUES (?, ?, ?, ?, ?)',
  );
  try {
    for (const c of categoriesMock) {
      await statement.executeAsync(c.id, c.nome, c.tipo, c.icone, c.cor);
    }
  } finally {
    await statement.finalizeAsync();
  }
}

// Dados de demonstração para o app não abrir vazio no primeiro uso (vídeo e prints da entrega).
// As datas são relativas ao dia do primeiro boot.
export async function seedDemoData(db: SQLiteDatabase) {
  const insertTransaction = await db.prepareAsync(
    `INSERT INTO transacao (descricao, valor, data, tipo, categoria_id, status, observacao)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  try {
    for (const t of transactionsMock) {
      await insertTransaction.executeAsync(
        t.descricao,
        t.valor,
        t.data,
        t.tipo,
        t.categoria_id,
        t.status,
        t.observacao ?? null,
      );
    }
  } finally {
    await insertTransaction.finalizeAsync();
  }

  const insertBudget = await db.prepareAsync(
    'INSERT INTO meta (categoria_id, valor_limite, mes_ano) VALUES (?, ?, ?)',
  );
  try {
    for (const b of budgetsMock) {
      await insertBudget.executeAsync(b.categoria_id, b.valor_limite, b.mes_ano);
    }
  } finally {
    await insertBudget.finalizeAsync();
  }
}
