import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { ContentService } from '../../../../core/content.service';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.html',
  styleUrl: './header.css',
  host: {
    id: 'top',
    '(pointermove)': 'onPointer($event)',
  },
})
export class Header {
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  public profile = inject(ContentService).profile;

  public avatarFailed = signal(false);
  public spinning = signal(false);

  /** Dispara o giro do card; ignora enquanto um giro ainda está acontecendo. */
  public spin() {
    if (this.spinning()) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.spinning.set(true);
  }
  public typed = signal('');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stop = this.startTyping();
      destroyRef.onDestroy(stop);
    });
  }

  /** Digita e apaga cada palavra de `profile.typed`, em loop. */
  private startTyping(): () => void {
    const words = this.profile().typed.filter(Boolean);
    if (!words.length) return () => {};

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.typed.set(words.join(', '));
      return () => {};
    }

    let word = 0;
    let chars = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const current = words[word];
      chars += deleting ? -1 : 1;
      this.typed.set(current.slice(0, chars));

      let delay = deleting ? 45 : 95;
      if (!deleting && chars === current.length) {
        deleting = true;
        delay = 1600;
      } else if (deleting && chars === 0) {
        deleting = false;
        word = (word + 1) % words.length;
        delay = 350;
      }
      timer = setTimeout(tick, delay);
    };

    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }

  /** Posição do mouse em % para a grade iluminada do fundo. */
  public onPointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const rect = this.host.getBoundingClientRect();
    this.host.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    this.host.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }
}
