// Tabelas do DER do README. As restrições (CHECK, UNIQUE e FKs) garantem no banco
// as mesmas regras que os schemas Zod validam nos formulários.
export const SCHEMA_V1 = `
CREATE TABLE IF NOT EXISTS categoria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('receita', 'despesa')),
  icone TEXT NOT NULL,
  cor TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transacao (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  descricao TEXT NOT NULL,
  valor REAL NOT NULL CHECK (valor > 0),
  data TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('receita', 'despesa')),
  categoria_id INTEGER NOT NULL REFERENCES categoria (id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('pago', 'pendente')),
  observacao TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meta (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  categoria_id INTEGER NOT NULL REFERENCES categoria (id) ON DELETE CASCADE,
  valor_limite REAL NOT NULL CHECK (valor_limite > 0),
  mes_ano TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (categoria_id, mes_ano)
);

CREATE INDEX IF NOT EXISTS idx_transacao_data ON transacao (data);
CREATE INDEX IF NOT EXISTS idx_transacao_categoria ON transacao (categoria_id);
`;
