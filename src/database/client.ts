import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '@/database/migrations';

const DATABASE_NAME = 'finpulse.db';

let databasePromise: Promise<SQLiteDatabase> | null = null;

async function openAndMigrate() {
  const db = await openDatabaseAsync(DATABASE_NAME);
  // foreign_keys vem desligado por padrão no SQLite e vale por conexão.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrate(db);
  return db;
}

// Conexão única compartilhada. Fica fora do React porque os repositories são
// chamados pelas ações do store Zustand, não só por componentes.
export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openAndMigrate().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}
