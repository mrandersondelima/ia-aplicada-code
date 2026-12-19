// apps/web/src/app/documentos/documentos.ts  (envio de arquivo de texto)
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BaseVivaApi, mensagemDeErro } from '../api/baseviva-api';
import type { DocumentoResumo } from '../api/tipos';

const TAMANHO_MAXIMO = 1_000_000; // 1 MB no MVP; a API aceita até 2 milhões de caracteres

@Component({
  selector: 'bv-documentos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="titulo-docs">
      <h2 id="titulo-docs">Documentos</h2>
      <label for="arquivo">Enviar arquivo de texto (.txt ou .md)</label>
      <input id="arquivo" type="file" accept=".txt,.md,text/plain,text/markdown" (change)="aoEscolher($event)" />
      @if (status()) { <p role="status">{{ status() }}</p> }
      @if (erro()) { <p role="alert" class="erro">{{ erro() }}</p> }
      <ul>
        @for (d of documentos(); track d.id) {
          <li>{{ d.titulo }} <button type="button" (click)="remover(d)" [attr.aria-label]="'Remover ' + d.titulo">Remover</button></li>
        } @empty { <li>Nenhum documento ainda.</li> }
      </ul>
    </section>
  `
})
export class Documentos {
  private api = inject(BaseVivaApi);
  readonly documentos = signal<DocumentoResumo[]>([]);
  readonly status = signal('');
  readonly erro = signal<string | null>(null);

  constructor() { this.atualizar(); }

  atualizar() {
    this.api.listarDocumentos().subscribe({ next: r => this.documentos.set(r.documentos), error: e => this.erro.set(mensagemDeErro(e)) });
  }

  async aoEscolher(ev: Event) {
    const arquivo = (ev.target as HTMLInputElement).files?.[0];
    if (!arquivo) return;
    this.erro.set(null);
    if (arquivo.size > TAMANHO_MAXIMO) { this.erro.set('Arquivo maior que 1 MB.'); return; }
    const texto = await arquivo.text();
    this.status.set('Enviando...');
    this.api.enviarDocumento(arquivo.name, texto).subscribe({
      next: r => { this.status.set(r.duplicado ? 'Este documento já estava indexado.' : `Indexado em ${r.trechos} trechos.`); this.atualizar(); },
      error: e => { this.status.set(''); this.erro.set(mensagemDeErro(e)); }
    });
  }

  remover(d: DocumentoResumo) {
    if (!confirm(`Remover "${d.titulo}"? Esta ação não pode ser desfeita.`)) return;
    this.api.removerDocumento(d.id).subscribe({ next: () => this.atualizar(), error: e => this.erro.set(mensagemDeErro(e)) });
  }
}
