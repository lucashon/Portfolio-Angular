import { Component, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../../core/supabase.service';
import { ToastService } from '../../../core/toast.service';
import { resolveIcon } from '../../../core/seed';
import { optimizeImage } from '../../../core/image';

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
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .row .adm-input { flex: 1 1 180px; min-width: 0; }
    img { width: 40px; height: 40px; object-fit: cover; border-radius: 6px; background: var(--surface-3); flex-shrink: 0; }
    .err { color: var(--danger); }
  `,
})
export class UploadField {
  private supabase = inject(SupabaseService);
  private toast = inject(ToastService);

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
      const optimized = await optimizeImage(file);
      if (optimized.size > 5 * 1024 * 1024) throw new Error('Arquivo maior que 5 MB.');
      this.value.set(await this.supabase.upload(optimized, this.folder()));
      const kb = Math.round(optimized.size / 1024);
      this.toast.success('Arquivo enviado (' + kb + ' KB)', 'Clique em “Salvar e publicar” para aplicar no site.');
    } catch (e) {
      const message = (e as Error).message;
      this.error.set(message);
      this.toast.error('Falha no envio', message);
    } finally {
      this.busy.set(false);
      input.value = '';
    }
  }
}
