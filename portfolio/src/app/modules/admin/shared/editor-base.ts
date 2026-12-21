import { Directive, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../../core/content.service';
import { ContentKey, IContent } from '../../portfolio/interface/content.interface';

/**
 * Base dos editores: trabalha numa cópia (`draft`) da seção e só grava no
 * Supabase ao clicar em Salvar. `dirty` compara a cópia com o que está publicado.
 */
@Directive()
export abstract class EditorBase<K extends ContentKey> {
  protected content = inject(ContentService);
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
    } catch (e) {
      this.error.set((e as Error).message);
      this.status.set('error');
    }
  }

  public discard() {
    this.init();
    this.status.set('idle');
  }

  /** Move um item da lista para cima (-1) ou para baixo (1). */
  public move<T>(list: T[], index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
  }
}
