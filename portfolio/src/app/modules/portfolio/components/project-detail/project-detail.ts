import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { assetUrl, resolveIcon } from '../../../../core/seed';
import { IProject } from '../../interface/project.interface';

/** Ficha técnica de um projeto, num <dialog> nativo (Esc, foco e backdrop de graça). */
@Component({
  selector: 'app-project-detail',
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.css',
})
export class ProjectDetail {
  public project = input.required<IProject>();
  public position = input(1);
  public total = input(1);

  public closed = output<void>();
  public navigate = output<1 | -1>();

  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  public icon = resolveIcon;
  public asset = assetUrl;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const opener = document.activeElement as HTMLElement | null;

    // trava a rolagem do fundo; no iOS Safari só `overflow: hidden` não basta
    const scrollY = window.scrollY;
    const body = document.body.style;
    const html = document.documentElement.style;

    afterNextRender(() => {
      this.dialog().nativeElement.showModal();
      html.overflow = 'hidden';
      html.scrollBehavior = 'auto';
      Object.assign(body, { position: 'fixed', top: `-${scrollY}px`, left: '0', right: '0', width: '100%' });
    });

    destroyRef.onDestroy(() => {
      Object.assign(body, { position: '', top: '', left: '', right: '', width: '' });
      html.overflow = '';
      window.scrollTo(0, scrollY);
      html.scrollBehavior = '';
      opener?.focus({ preventScroll: true }); // devolve o foco ao card
    });
  }

  public close() {
    this.dialog().nativeElement.close(); // dispara (close) → closed
  }

  /** Clique fora da folha (no backdrop) fecha. */
  public onClick(event: MouseEvent) {
    if (event.target === this.dialog().nativeElement) this.close();
  }

  public onKey(event: KeyboardEvent) {
    if (this.total() < 2) return;
    if (event.key === 'ArrowRight') this.navigate.emit(1);
    if (event.key === 'ArrowLeft') this.navigate.emit(-1);
  }

  public pad(n: number) {
    return n.toString().padStart(2, '0');
  }

  public github(repo: string) {
    return `https://github.com/lucashon/${repo}`;
  }
}
