import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorBase } from '../shared/editor-base';
import { SaveBar } from '../shared/save-bar';
import { UploadField } from '../shared/upload-field';

@Component({
  selector: 'adm-profile-editor',
  imports: [FormsModule, SaveBar, UploadField],
  template: `
    <div class="adm-card adm-grid">
      <label class="adm-field"><span>nome</span>
        <input class="adm-input" [(ngModel)]="draft.name" /></label>
      <label class="adm-field"><span>localização</span>
        <input class="adm-input" [(ngModel)]="draft.location" /></label>
      <label class="adm-field"><span>cargo</span>
        <input class="adm-input" [(ngModel)]="draft.role" /></label>
      <label class="adm-field"><span>complemento do cargo</span>
        <input class="adm-input" [(ngModel)]="draft.company" placeholder="no SENAI" /></label>

      <label class="adm-field full"><span>palavras digitadas no topo (separadas por vírgula)</span>
        <input class="adm-input" [ngModel]="draft.typed.join(', ')" [ngModelOptions]="{ updateOn: 'blur' }"
          (ngModelChange)="draft.typed = split($event)" /></label>

      <label class="adm-field full"><span>bio</span>
        <textarea class="adm-input" rows="5" [(ngModel)]="draft.bio"></textarea></label>

      <adm-upload-field class="full" label="foto" folder="avatar" [(value)]="draft.avatar" />
      <adm-upload-field class="full" label="currículo (PDF)" folder="cv" accept="application/pdf" [preview]="false" [(value)]="draft.cv" />

      <label class="adm-field full"><span>linkedin</span>
        <input class="adm-input" [(ngModel)]="draft.linkedin" /></label>
    </div>

    <h3>Contatos</h3>
    <div class="list">
      @for (c of draft.contacts; track $index; let i = $index, first = $first, last = $last) {
        <div class="adm-card contact">
          <input class="adm-input" [(ngModel)]="c.label" placeholder="Rótulo" aria-label="Rótulo" />
          <input class="adm-input" [(ngModel)]="c.value" placeholder="Texto exibido" aria-label="Texto exibido" />
          <input class="adm-input" [(ngModel)]="c.href" placeholder="Link (https://, mailto:)" aria-label="Link" />
          <input class="adm-input" [(ngModel)]="c.icon" placeholder="Ícone (assets/icons/...)" aria-label="Ícone" />
          <div class="tools">
            <button type="button" class="adm-icon-btn" [disabled]="first" (click)="move(draft.contacts, i, -1)" aria-label="Subir"><span class="material-icons">arrow_upward</span></button>
            <button type="button" class="adm-icon-btn" [disabled]="last" (click)="move(draft.contacts, i, 1)" aria-label="Descer"><span class="material-icons">arrow_downward</span></button>
            <button type="button" class="adm-icon-btn danger" (click)="draft.contacts.splice(i, 1)" aria-label="Remover"><span class="material-icons">delete</span></button>
          </div>
        </div>
      }
      <button type="button" class="btn btn-ghost btn-sm add" (click)="draft.contacts.push({ label: '', value: '', href: '', icon: '' })">
        + contato
      </button>
    </div>

    <adm-save-bar [dirty]="dirty" [status]="status()" [error]="error()" (save)="save()" (discard)="discard()" />
  `,
  styles: `
    h3 { margin: 32px 0 12px; font-size: 15px; }
    .list { display: grid; gap: 10px; }
    .contact { display: grid; grid-template-columns: 1fr 1.4fr 1.6fr 1.4fr auto; gap: 8px; padding: 12px; }
    .tools { display: flex; gap: 4px; }
    .add { justify-self: start; }
    @media (max-width: 900px) { .contact { grid-template-columns: 1fr 1fr; } }
  `,
})
export class ProfileEditor extends EditorBase<'profile'> {
  protected readonly key = 'profile';

  constructor() {
    super();
    this.init();
  }

  public split(value: string) {
    return value.split(',').map((s) => s.trim()).filter(Boolean);
  }
}
