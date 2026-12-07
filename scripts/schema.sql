-- Esquema de la tabla de leads para Neon Postgres.
-- Ejecútalo en el SQL Editor de Neon (Project → SQL Editor) una sola vez.

CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text,
  telefono text,
  ubicacion text,
  metros_cuadrados numeric,
  mensaje text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx
  ON leads (created_at DESC);
