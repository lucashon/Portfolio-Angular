import { Component, OnInit, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorBase } from '../shared/editor-base';
import { SaveBar } from '../shared/save-bar';

/** Edita Experiência ou Formação (mesmo formato de linha do tempo). */
@Component({
  selector: 'adm-timeline-editor',
  imports: [FormsModule, SaveBar],
  template: `
    <div class="list">
      @for (item of draft; track $index; let i = $index, first = $first, last = $last) {
        <div class="adm-card adm-grid">
          <label class="adm-field"><span>título</span>
            <input class="adm-input" [(ngModel)]="item.title" /></label>
          <label class="adm-field"><span>local</span>
            <input class="adm-input" [(ngModel)]="item.place" /></label>
          <label class="adm-field"><span>período</span>
            <input class="adm-input" [(ngModel)]="item.period" placeholder="2024 – atual" /></label>
          <div class="adm-field">
            <span>opções</span>
            <div class="tools">
              <label class="adm-check"><input type="checkbox" [(ngModel)]="item.current" /> em andamento</label>
              <span class="spacer"></span>
              <button type="button" class="adm-icon-btn" [disabled]="first" (click)="move(draft, i, -1)" aria-label="Subir"><span class="material-icons">arrow_upward</span></button>
              <button type="button" class="adm-icon-btn" [disabled]="last" (click)="move(draft, i, 1)" aria-label="Descer"><span class="material-icons">arrow_downward</span></button>
              <button type="button" class="adm-icon-btn danger" (click)="remove(i)" aria-label="Remover"><span class="material-icons">delete</span></button>
            </div>
          </div>
          <label class="adm-field full"><span>descrição (use &lt;b&gt;texto&lt;/b&gt; para destacar)</span>
            <textarea class="adm-input" rows="4" [(ngModel)]="item.text"></textarea></label>
        </div>
      }
    </div>

    <button type="button" class="btn btn-ghost btn-sm add" (click)="draft.push({ title: '', place: '', period: '', text: '' })">
      + adicionar item
    </button>

    <adm-save-bar [dirty]="dirty" [status]="status()" [error]="error()" (save)="save()" (discard)="discard()" />
  `,
  styles: `
    .list { display: grid; gap: 14px; }
    .tools { display: flex; align-items: center; gap: 4px; min-height: 42px; }
    .spacer { flex: 1; }
    .add { margin-top: 14px; }
  `,
})
export class TimelineEditor extends EditorBase<'experiences' | 'education'> implements OnInit {
  public section = input.required<'experiences' | 'education'>();
  protected get key() {
    return this.section();
  }

  ngOnInit() {
    this.init();
  }

  public remove(i: number) {
    if (confirm(`Remover "${this.draft[i].title || 'item'}"?`)) this.draft.splice(i, 1);
  }
}
