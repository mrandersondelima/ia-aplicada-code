CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS trechos (
  id        SERIAL PRIMARY KEY,
  fonte     TEXT NOT NULL,
  conteudo  TEXT NOT NULL,
  embedding VECTOR(1536)          -- dimensão do modelo de embeddings
);

CREATE INDEX IF NOT EXISTS trechos_hnsw
  ON trechos USING hnsw (embedding vector_cosine_ops);
