import { Component, computed, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../../core/supabase.service';
import { ToastService } from '../../../core/toast.service';
import { resolveIcon } from '../../../core/seed';
import { optimizeImage } from '../../../core/image';
import { ImageCropper } from './image-cropper';

const RASTER = /^image\/(png|jpe?g|webp)$/;

/**
 * Campo de URL com botão de upload para o Supabase Storage e pré-visualização.
 * Com `aspect`, toda imagem passa pela tela de enquadramento antes de subir,
 * já no formato exato em que aparece no site.
 */
@Component({
  selector: 'adm-upload-field',
  imports: [FormsModule, ImageCropper],
  template: `
    <div class="adm-field">
      <span>{{ label() }}</span>
      <div class="row">
        @if (preview() && value()) {
          <img class="thumb" [class.wide]="aspect()" [style.aspect-ratio]="aspect() ?? 1" [src]="resolve(value())" alt="" />
        }
        <input class="adm-input" [attr.aria-label]="label()" [ngModel]="value()" (ngModelChange)="value.set($event)" [placeholder]="placeholder()" />
        @if (canReframe()) {
          <button type="button" class="btn btn-secondary btn-sm" [disabled]="busy()" (click)="reframe()" title="Escolher a parte da imagem que aparece no site">
            <span class="material-icons" aria-hidden="true">crop</span> Enquadrar
          </button>
        }
        <button type="button" class="btn btn-secondary btn-sm" [disabled]="busy()" (click)="file.click()">
          <span class="material-icons" aria-hidden="true">upload</span>
          {{ busy() ? 'Enviando…' : 'Enviar' }}
        </button>
        <input #file type="file" hidden [accept]="accept()" (change)="pick(file)" />
      </div>
      @if (error()) { <small class="err">{{ error() }}</small> }
    </div>

    @if (cropSrc(); as src) {
      <adm-image-cropper [src]="src" [aspect]="aspect()!" [outputWidth]="outputWidth()"
        (done)="cropped($event)" (cancel)="closeCrop()" />
    }
  `,
  styles: `
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .row .adm-input { flex: 1 1 180px; min-width: 0; }
    .thumb { width: 40px; height: auto; object-fit: cover; border-radius: 6px; background: var(--surface-3); flex-shrink: 0; }
    .thumb.wide { width: 64px; }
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
  /** Proporção usada no site (largura/altura). Ativa o enquadramento. */
  public aspect = input<number | null>(null);
  /** Largura máxima do arquivo enquadrado. */
  public outputWidth = input(1600);
  public value = model('');

  public busy = signal(false);
  public error = signal('');
  public cropSrc = signal<string | null>(null);
  public resolve = resolveIcon;
  private objectUrl: string | null = null;

  /** Dá para reenquadrar a imagem atual (não serve para SVG nem PDF). */
  public canReframe = computed(() => !!this.aspect() && !!this.value() && !/\.(svg|pdf)(\?|$)/i.test(this.value()));

  public pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (this.aspect() && RASTER.test(file.type)) {
      this.objectUrl = URL.createObjectURL(file);
      this.cropSrc.set(this.objectUrl);
    } else {
      this.send(file, true);
    }
  }

  public reframe() {
    this.cropSrc.set(this.resolve(this.value()));
  }

  public cropped(file: File) {
    this.closeCrop();
    this.send(file, false); // já sai do enquadramento em webp no tamanho certo
  }

  public closeCrop() {
    this.cropSrc.set(null);
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = null;
  }

  private async send(file: File, optimize: boolean) {
    this.busy.set(true);
    this.error.set('');
    try {
      const ready = optimize ? await optimizeImage(file) : file;
      if (ready.size > 5 * 1024 * 1024) throw new Error('Arquivo maior que 5 MB.');
      this.value.set(await this.supabase.upload(ready, this.folder()));
      const kb = Math.round(ready.size / 1024);
      this.toast.success('Arquivo enviado (' + kb + ' KB)', 'Clique em “Salvar e publicar” para aplicar no site.');
    } catch (e) {
      const message = (e as Error).message;
      this.error.set(message);
      this.toast.error('Falha no envio', message);
    } finally {
      this.busy.set(false);
    }
  }
}
