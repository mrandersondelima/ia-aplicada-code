// apps/web/src/app/api/baseviva-api.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import type { DocumentoResumo, ErroApi, RespostaPergunta, ResumoUso } from './tipos';

/** Mensagem legível para qualquer erro HTTP. */
export function mensagemDeErro(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    const corpo = e.error as Partial<ErroApi> | null;
    if (e.status === 429) return corpo?.tipo === 'limite_do_plano' ? 'O limite mensal de perguntas do plano foi atingido.' : 'Muitas requisições. Tente de novo em instantes.';
    if (e.status === 401) return 'Sessão inválida. Entre novamente.';
    if (e.status === 400 && corpo?.detalhes?.length) return corpo.detalhes.map(d => `${d.campo}: ${d.mensagem}`).join('; ');
    if (e.status === 0) return 'Sem conexão com o servidor.';
    return corpo?.titulo ?? 'Erro inesperado.';
  }
  return 'Erro inesperado.';
}

@Injectable({ providedIn: 'root' })
export class BaseVivaApi {
  private http = inject(HttpClient);
  private base = '/api/v1';

  perguntar(pergunta: string, k = 5): Observable<RespostaPergunta> {
    return this.http.post<RespostaPergunta>(`${this.base}/ask`, { pergunta, k });
  }
  listarDocumentos(): Observable<{ documentos: DocumentoResumo[] }> {
    return this.http.get<{ documentos: DocumentoResumo[] }>(`${this.base}/documents`);
  }
  enviarDocumento(titulo: string, texto: string) {
    return this.http.post<{ id: string; trechos: number; duplicado: boolean }>(`${this.base}/documents`, { titulo, texto });
  }
  removerDocumento(id: string) { return this.http.delete<void>(`${this.base}/documents/${id}`); }
  uso(): Observable<ResumoUso> { return this.http.get<ResumoUso>(`${this.base}/usage`); }
}
