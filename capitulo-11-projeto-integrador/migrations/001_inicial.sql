-- migrations/001_inicial.sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  plano text NOT NULL DEFAULT 'equipe',
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  titulo text NOT NULL,
  hash_conteudo text NOT NULL,
  status text NOT NULL DEFAULT 'pendente',   -- pendente, indexado, erro
  criado_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, hash_conteudo)
);

CREATE TABLE trechos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  documento_id uuid NOT NULL REFERENCES documentos(id) ON DELETE CASCADE,
  posicao int NOT NULL,
  texto text NOT NULL,
  embedding vector(768) NOT NULL            -- ajuste a dimensão ao modelo de embedding
);
CREATE INDEX ON trechos USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON trechos (tenant_id, documento_id);

CREATE TABLE uso (
  id bigserial PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  quando timestamptz NOT NULL DEFAULT now(),
  tokens_entrada int NOT NULL,
  tokens_saida int NOT NULL,
  custo_usd numeric(12,6) NOT NULL,
  latencia_ms int NOT NULL
);

-- Segurança em nível de linha: a sessão informa o inquilino atual
ALTER TABLE documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE trechos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE uso        ENABLE ROW LEVEL SECURITY;

CREATE POLICY isolamento ON documentos USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
CREATE POLICY isolamento ON trechos    USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
CREATE POLICY isolamento ON uso        USING (tenant_id = current_setting('app.tenant_id', true)::uuid);
