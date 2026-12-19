-- db/001_schema.sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documentos (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  text NOT NULL,
  titulo     text NOT NULL,
  hash       text NOT NULL,
  criado_em  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, hash)
);

CREATE TABLE trechos (
  id           bigserial PRIMARY KEY,
  tenant_id    text NOT NULL,
  documento_id uuid NOT NULL REFERENCES documentos(id) ON DELETE CASCADE,
  posicao      int  NOT NULL,
  texto        text NOT NULL,
  embedding    vector(768) NOT NULL
);

CREATE INDEX trechos_tenant_idx ON trechos (tenant_id);
CREATE INDEX trechos_hnsw_idx ON trechos USING hnsw (embedding vector_cosine_ops);

-- Isolamento: o banco filtra pelo inquilino da sessão
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos FORCE  ROW LEVEL SECURITY;
ALTER TABLE trechos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE trechos    FORCE  ROW LEVEL SECURITY;

CREATE POLICY isolamento ON documentos
  USING (tenant_id = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
CREATE POLICY isolamento ON trechos
  USING (tenant_id = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
