// src/ajuste/openai.ts
import OpenAI from 'openai';
import { createReadStream } from 'node:fs';
import type { ConfigAjuste, EstadoJob, ProvedorDeAjuste, StatusJob } from './provedor.js';

const ESTADOS: Record<string, EstadoJob> = {
  validating_files: 'validando', queued: 'na_fila', running: 'executando', succeeded: 'concluido', failed: 'falhou', cancelled: 'cancelado'
};

export class AjusteOpenAI implements ProvedorDeAjuste {
  readonly nome = 'openai';
  constructor(private cliente: OpenAI = new OpenAI()) {}      // lê OPENAI_API_KEY do ambiente

  async enviarDados(caminho: string) {
    const f = await this.cliente.files.create({ file: createReadStream(caminho), purpose: 'fine-tune' });
    return f.id;
  }

  async criarJob(c: ConfigAjuste, treinoId: string, validacaoId?: string) {
    const job = await this.cliente.fineTuning.jobs.create({
      model: c.modeloBase,                                  // por exemplo, 'gpt-6-luna' (confira a lista vigente)
      training_file: treinoId, validation_file: validacaoId, suffix: c.sufixo, seed: c.semente,
      method: { type: 'supervised', supervised: { hyperparameters: {
        n_epochs: c.epocas ?? 'auto', batch_size: c.tamanhoLote ?? 'auto', learning_rate_multiplier: c.taxaMultiplicador ?? 'auto'
      } } }
    });
    return job.id;
  }

  async status(jobId: string): Promise<StatusJob> {
    const j = await this.cliente.fineTuning.jobs.retrieve(jobId);
    return { id: j.id, estado: ESTADOS[j.status] ?? 'executando', modeloAjustado: j.fine_tuned_model ?? undefined, erro: j.error?.message };
  }

  async cancelar(jobId: string) { await this.cliente.fineTuning.jobs.cancel(jobId); }

  async eventos(jobId: string) {
    const pagina = await this.cliente.fineTuning.jobs.listEvents(jobId, { limit: 20 });
    return pagina.data.map(e => `${new Date(e.created_at * 1000).toISOString()} ${e.message}`);
  }
}

/** Usando o modelo ajustado: o MESMO system prompt do treino, temperatura 0 para extração. */
export async function usarModeloOpenAI(cliente: OpenAI, modeloAjustado: string, system: string, texto: string) {
  const r = await cliente.chat.completions.create({ model: modeloAjustado, temperature: 0, messages: [{ role: 'system', content: system }, { role: 'user', content: texto }] });
  return { conteudo: r.choices[0]?.message.content ?? '', tokensEntrada: r.usage?.prompt_tokens ?? 0, tokensSaida: r.usage?.completion_tokens ?? 0 };
}
