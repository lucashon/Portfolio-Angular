import { Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { ThemeService } from '../../../../core/theme.service';

const THEME_UI = {
  system: { icon: 'brightness_auto', label: 'Tema automático, igual ao do aparelho. Tocar para usar o claro' },
  light: { icon: 'light_mode', label: 'Tema claro. Tocar para usar o escuro' },
  dark: { icon: 'dark_mode', label: 'Tema escuro. Tocar para voltar ao automático' },
};

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
  host: {
    '[class.scrolled]': 'scrolled()',
    '(window:scroll)': 'onScroll()',
  },
})
export class Navbar {
  public links = [
    { id: 'stack', label: 'stack' },
    { id: 'trajetoria', label: 'trajetória' },
    { id: 'projetos', label: 'projetos' },
    { id: 'contato', label: 'contato' },
  ];

  public theme = inject(ThemeService);
  public themeUi = computed(() => THEME_UI[this.theme.mode()]);

  public active = signal('');
  public scrolled = signal(false);
  public progress = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.onScroll();

      // seção ativa = a que cruza a faixa central da tela
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) if (entry.isIntersecting) this.active.set(entry.target.id);
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );

      // projetos entra com @defer; observa o que existir e tenta de novo depois
      const observe = () =>
        this.links.forEach(({ id }) => {
          const el = document.getElementById(id);
          if (el) observer.observe(el);
        });
      observe();
      const retry = setTimeout(observe, 1500);

      destroyRef.onDestroy(() => {
        clearTimeout(retry);
        observer.disconnect();
      });
    });
  }

  public onScroll() {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    const max = scrollHeight - clientHeight;
    this.scrolled.set(scrollTop > 8);
    this.progress.set(max > 0 ? (scrollTop / max) * 100 : 0);
    if (scrollTop < 200) this.active.set('');
  }
}
