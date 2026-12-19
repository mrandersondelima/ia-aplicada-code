-- coluna de texto para busca léxica
ALTER TABLE trechos ADD COLUMN IF NOT EXISTS tsv tsvector
  GENERATED ALWAYS AS (to_tsvector('portuguese', conteudo)) STORED;
CREATE INDEX IF NOT EXISTS trechos_tsv ON trechos USING gin (tsv);

-- lista léxica
SELECT id FROM trechos
 WHERE tsv @@ plainto_tsquery('portuguese', $1)
 ORDER BY ts_rank(tsv, plainto_tsquery('portuguese', $1)) DESC LIMIT 20;

-- lista vetorial
SELECT id FROM trechos ORDER BY embedding <=> $1 LIMIT 20;
