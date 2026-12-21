import { Component, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../../core/supabase.service';
import { resolveIcon } from '../../../core/seed';

/** Campo de URL com botão de upload para o Supabase Storage e pré-visualização. */
@Component({
  selector: 'adm-upload-field',
  imports: [FormsModule],
  template: `
    <div class="adm-field">
      <span>{{ label() }}</span>
      <div class="row">
        @if (preview() && value()) {
          <img [src]="resolve(value())" alt="" />
        }
        <input class="adm-input" [attr.aria-label]="label()" [ngModel]="value()" (ngModelChange)="value.set($event)" [placeholder]="placeholder()" />
        <button type="button" class="btn btn-secondary btn-sm" [disabled]="busy()" (click)="file.click()">
          <span class="material-icons" aria-hidden="true">upload</span>
          {{ busy() ? 'Enviando…' : 'Enviar' }}
        </button>
        <input #file type="file" hidden [accept]="accept()" (change)="upload(file)" />
      </div>
      @if (error()) { <small class="err">{{ error() }}</small> }
    </div>
  `,
  styles: `
    .row { display: flex; gap: 8px; align-items: center; }
    img { width: 40px; height: 40px; object-fit: cover; border-radius: 6px; background: var(--surface-3); flex-shrink: 0; }
    .err { color: #ff6b6b; }
  `,
})
export class UploadField {
  private supabase = inject(SupabaseService);

  public label = input('Imagem');
  public folder = input('images');
  public accept = input('image/*');
  public placeholder = input('https://… ou assets/…');
  public preview = input(true);
  public value = model('');

  public busy = signal(false);
  public error = signal('');
  public resolve = resolveIcon;

  public async upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    this.busy.set(true);
    this.error.set('');
    try {
      this.value.set(await this.supabase.upload(file, this.folder()));
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.busy.set(false);
      input.value = '';
    }
  }
}
