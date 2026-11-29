import type { SQLiteDatabase } from 'expo-sqlite';

import { SCHEMA_V1 } from '@/database/schema';
import { seedDefaultCategories, seedDemoData } from '@/database/seed';

type Migration = (db: SQLiteDatabase) => Promise<void>;

// A posição no array é a versão. Nunca altere uma migration já publicada:
// adicione uma nova no fim para que bancos existentes sejam atualizados.
const migrations: Migration[] = [
  async (db) => {
    await db.execAsync(SCHEMA_V1);
    await seedDefaultCategories(db);
    await seedDemoData(db);
  },
];

// A versão aplicada fica no PRAGMA user_version do próprio arquivo do banco.
export async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  for (let version = currentVersion; version < migrations.length; version++) {
    await db.withTransactionAsync(async () => {
      await migrations[version](db);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
