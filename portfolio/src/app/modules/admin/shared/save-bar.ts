import { Component, input, output } from '@angular/core';

@Component({
  selector: 'adm-save-bar',
  template: `
    <div class="adm-savebar">
      @switch (status()) {
        @case ('saving') { <span class="status">salvando…</span> }
        @case ('error') { <span class="status err">erro: {{ error() }}</span> }
        @default {
          @if (dirty()) {
            <span class="status dirty">● alterações não salvas</span>
          } @else if (status() === 'saved') {
            <span class="status ok">✓ publicado</span>
          } @else {
            <span class="status">sem alterações</span>
          }
        }
      }
      <button type="button" class="btn btn-secondary btn-sm" [disabled]="!dirty() || status() === 'saving'" (click)="discard.emit()">
        Descartar
      </button>
      <button type="button" class="btn btn-primary btn-sm" [disabled]="!dirty() || status() === 'saving'" (click)="save.emit()">
        Salvar e publicar
      </button>
    </div>
  `,
})
export class SaveBar {
  public dirty = input(false);
  public status = input<string>('idle');
  public error = input('');
  public save = output<void>();
  public discard = output<void>();
}
