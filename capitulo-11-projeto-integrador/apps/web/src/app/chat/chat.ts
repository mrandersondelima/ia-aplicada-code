// apps/web/src/app/chat/chat.ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BaseVivaApi, mensagemDeErro } from '../api/baseviva-api';
import type { Citacao } from '../api/tipos';

interface Mensagem { autor: 'usuario' | 'assistente'; texto: string; citacoes: Citacao[]; abstencao: boolean; custoUsd?: number }

@Component({
  selector: 'bv-chat',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="titulo-chat">
      <h2 id="titulo-chat">Pergunte aos seus documentos</h2>

      <ol class="mensagens" aria-live="polite">
        @for (m of mensagens(); track $index) {
          <li [class]="m.autor">
            <p>{{ m.texto }}</p>
            @if (m.abstencao) {
              <p class="aviso">Não encontrei isso nos documentos enviados.</p>
            }
            @if (m.citacoes.length) {
              <ul class="citacoes" aria-label="Fontes">
                @for (c of m.citacoes; track c.n) {
                  <li>[{{ c.n }}] {{ c.titulo }} (trecho {{ c.posicao }})</li>
                }
              </ul>
            }
          </li>
        } @empty {
          <li class="vazio">Envie documentos e faça a primeira pergunta.</li>
        }
      </ol>

      @if (erro()) { <p role="alert" class="erro">{{ erro() }}</p> }

      <form (ngSubmit)="enviar()">
        <label for="pergunta">Sua pergunta</label>
        <input id="pergunta" name="pergunta" [(ngModel)]="pergunta" [disabled]="carregando()" maxlength="2000" autocomplete="off" />
        <button type="submit" [disabled]="carregando() || pergunta().trim().length < 3">
          {{ carregando() ? 'Consultando...' : 'Perguntar' }}
        </button>
      </form>
    </section>
  `
})
export class Chat {
  private api = inject(BaseVivaApi);
  readonly pergunta = signal('');
  readonly mensagens = signal<Mensagem[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);

  enviar() {
    const texto = this.pergunta().trim();
    if (texto.length < 3 || this.carregando()) return;
    this.erro.set(null);
    this.carregando.set(true);
    this.mensagens.update(l => [...l, { autor: 'usuario', texto, citacoes: [], abstencao: false }]);
    this.pergunta.set('');
    this.api.perguntar(texto).subscribe({
      next: r => {
        this.mensagens.update(l => [...l, { autor: 'assistente', texto: r.resposta, citacoes: r.citacoes, abstencao: r.abstencao, custoUsd: r.custoUsd }]);
        this.carregando.set(false);
      },
      error: e => { this.erro.set(mensagemDeErro(e)); this.carregando.set(false); }
    });
  }
}
