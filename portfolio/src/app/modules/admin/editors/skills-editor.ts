import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { resolveIcon } from '../../../core/seed';
import { EditorBase } from '../shared/editor-base';
import { SaveBar } from '../shared/save-bar';

@Component({
  selector: 'adm-skills-editor',
  imports: [FormsModule, SaveBar],
  template: `
    <p class="tip">
      Ícone: caminho do <a href="https://devicon.dev" target="_blank" rel="noopener">devicon</a>
      (ex.: <code>react/react-original.svg</code>), um asset local ou uma URL.
    </p>

    <div class="groups">
      @for (group of draft; track $index; let g = $index, gFirst = $first, gLast = $last) {
        <div class="adm-card">
          <div class="head">
            <input class="adm-input title" [(ngModel)]="group.title" aria-label="Nome do grupo" />
            <button type="button" class="adm-icon-btn" [disabled]="gFirst" (click)="move(draft, g, -1)" aria-label="Mover grupo para cima"><span class="material-icons">arrow_upward</span></button>
            <button type="button" class="adm-icon-btn" [disabled]="gLast" (click)="move(draft, g, 1)" aria-label="Mover grupo para baixo"><span class="material-icons">arrow_downward</span></button>
            <button type="button" class="adm-icon-btn danger" (click)="removeGroup(g)" aria-label="Remover grupo"><span class="material-icons">delete</span></button>
          </div>

          @for (item of group.items; track $index; let i = $index, first = $first, last = $last) {
            <div class="item">
              <img [src]="icon(item.src)" alt="" width="22" height="22" />
              <input class="adm-input" [(ngModel)]="item.alt" placeholder="Nome" aria-label="Nome da tecnologia" />
              <input class="adm-input" [(ngModel)]="item.src" placeholder="ícone" aria-label="Ícone" />
              <button type="button" class="adm-icon-btn" [disabled]="first" (click)="move(group.items, i, -1)" aria-label="Subir"><span class="material-icons">arrow_upward</span></button>
              <button type="button" class="adm-icon-btn" [disabled]="last" (click)="move(group.items, i, 1)" aria-label="Descer"><span class="material-icons">arrow_downward</span></button>
              <button type="button" class="adm-icon-btn danger" (click)="group.items.splice(i, 1)" aria-label="Remover"><span class="material-icons">close</span></button>
            </div>
          }
          <button type="button" class="btn btn-ghost btn-sm" (click)="group.items.push({ alt: '', src: '' })">+ tecnologia</button>
        </div>
      }
    </div>

    <button type="button" class="btn btn-ghost btn-sm add" (click)="draft.push({ title: 'Novo grupo', items: [] })">+ grupo</button>

    <adm-save-bar [dirty]="dirty" [status]="status()" [error]="error()" (save)="save()" (discard)="discard()" />
  `,
  styles: `
    .tip { margin-bottom: 16px; font-size: 13px; }
    .tip a { color: var(--primary-text); }
    .tip code { font: 12px var(--font-mono); color: var(--text-1); }
    .groups { display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 14px; }
    .head, .item { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
    .head { margin-bottom: 14px; }
    .title { font-weight: 500; }
    .item img { flex-shrink: 0; width: 22px; height: 22px; }
    .item .adm-input { padding: 7px 10px; }
    .add { margin-top: 14px; }
    @media (max-width: 520px) { .groups { grid-template-columns: 1fr; } }
  `,
})
export class SkillsEditor extends EditorBase<'skills'> {
  protected readonly key = 'skills';
  public icon = resolveIcon;

  constructor() {
    super();
    this.init();
  }

  public removeGroup(i: number) {
    if (confirm(`Remover o grupo "${this.draft[i].title}" e todas as tecnologias dele?`)) this.draft.splice(i, 1);
  }
}
