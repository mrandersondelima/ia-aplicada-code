// src/ajuste/gemini.ts
import { AdapterSize, GoogleGenAI } from '@google/genai';
import type { ConfigAjuste, EstadoJob, ProvedorDeAjuste, StatusJob } from './provedor.js';

const ESTADOS: Record<string, EstadoJob> = {
  JOB_STATE_QUEUED: 'na_fila', JOB_STATE_PENDING: 'na_fila', JOB_STATE_RUNNING: 'executando', JOB_STATE_CANCELLING: 'executando',
  JOB_STATE_SUCCEEDED: 'concluido', JOB_STATE_FAILED: 'falhou', JOB_STATE_CANCELLED: 'cancelado'
};
const ADAPTADOR = { 1: AdapterSize.ADAPTER_SIZE_ONE, 2: AdapterSize.ADAPTER_SIZE_TWO, 4: AdapterSize.ADAPTER_SIZE_FOUR, 8: AdapterSize.ADAPTER_SIZE_EIGHT } as const;

export function criarClienteVertex(projeto: string, regiao = 'us-central1') {
  return new GoogleGenAI({ vertexai: true, project: projeto, location: regiao, httpOptions: { apiVersion: 'v1beta1' } });
}

export class AjusteGemini implements ProvedorDeAjuste {
  readonly nome = 'gemini-vertex';
  /** `enviarParaGcs` copia o arquivo local para um bucket e devolve o URI gs:// (por exemplo, com @google-cloud/storage ou gsutil). */
  constructor(private ai: GoogleGenAI, private enviarParaGcs: (caminhoLocal: string) => Promise<string>) {}

  enviarDados(caminho: string) { return this.enviarParaGcs(caminho); }

  async criarJob(c: ConfigAjuste, treinoUri: string, validacaoUri?: string) {
    const job = await this.ai.tunings.tune({
      baseModel: c.modeloBase,                                // por exemplo, 'gemini-3.5-flash' (confira a lista vigente)
      trainingDataset: { gcsUri: treinoUri },
      config: {
        tunedModelDisplayName: c.sufixo, epochCount: c.epocas, learningRateMultiplier: c.taxaMultiplicador,
        adapterSize: ADAPTADOR[c.tamanhoAdaptador ?? 4], validationDataset: validacaoUri ? { gcsUri: validacaoUri } : undefined
      }
    });
    return job.name as string;
  }

  async status(jobId: string): Promise<StatusJob> {
    const j = await this.ai.tunings.get({ name: jobId });
    return { id: jobId, estado: ESTADOS[String(j.state)] ?? 'executando', modeloAjustado: j.tunedModel?.endpoint ?? j.tunedModel?.model ?? undefined, erro: j.error?.message };
  }

  async cancelar(jobId: string) { await this.ai.tunings.cancel({ name: jobId }); }
}

export async function usarModeloGemini(ai: GoogleGenAI, endpoint: string, system: string, texto: string) {
  const r = await ai.models.generateContent({ model: endpoint, contents: [{ role: 'user', parts: [{ text: texto }] }], config: { systemInstruction: system, temperature: 0 } });
  return { conteudo: r.text ?? '', tokensEntrada: r.usageMetadata?.promptTokenCount ?? 0, tokensSaida: r.usageMetadata?.candidatesTokenCount ?? 0 };
}
