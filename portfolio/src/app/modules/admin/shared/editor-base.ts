import { Directive, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../../core/content.service';
import { ToastService } from '../../../core/toast.service';
import { ContentKey, IContent } from '../../portfolio/interface/content.interface';

/**
 * Base dos editores: trabalha numa cópia (`draft`) da seção e só grava no
 * Supabase ao clicar em Salvar. `dirty` compara a cópia com o que está publicado.
 */
@Directive()
export abstract class EditorBase<K extends ContentKey> {
  protected content = inject(ContentService);
  protected toast = inject(ToastService);
  protected abstract get key(): K;

  public draft!: IContent[K];
  public status = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
  public error = signal('');

  private published = computed(() => JSON.stringify(this.content.content()[this.key]));

  protected init() {
    this.draft = structuredClone(this.content.content()[this.key]);
  }

  public get dirty(): boolean {
    return JSON.stringify(this.draft) !== this.published();
  }

  public async save() {
    this.status.set('saving');
    this.error.set('');
    try {
      await this.content.save(this.key, this.draft);
      this.status.set('saved');
      this.toast.success('Alterações salvas', 'Já estão publicadas no site.');
    } catch (e) {
      const message = (e as Error).message;
      this.error.set(message);
      this.status.set('error');
      this.toast.error('Não foi possível salvar', message);
    }
  }

  public discard() {
    this.init();
    this.status.set('idle');
    this.toast.info('Alterações descartadas');
  }

  /** Move um item da lista para cima (-1) ou para baixo (1). */
  public move<T>(list: T[], index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
  }
}
