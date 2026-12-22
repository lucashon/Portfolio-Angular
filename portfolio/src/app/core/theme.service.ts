import { Injectable, computed, effect, signal } from '@angular/core';

export type ThemeMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'theme';
const COLORS = { dark: '#0f0f17', light: '#f6f7f9' };
const NEXT: Record<ThemeMode, ThemeMode> = { system: 'light', light: 'dark', dark: 'system' };

/**
 * Tema do site. Por padrão segue o aparelho (como Instagram e WhatsApp) e muda
 * sozinho quando o celular troca entre claro e escuro. Se a pessoa escolher
 * claro ou escuro no botão, a escolha fica salva neste navegador.
 * O public/theme-init.js aplica a escolha salva antes do Angular carregar (sem piscar).
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private media = window.matchMedia('(prefers-color-scheme: light)');
  private systemLight = signal(this.media.matches);

  public mode = signal<ThemeMode>(readSaved());
  public resolved = computed<'light' | 'dark'>(() => {
    const mode = this.mode();
    if (mode !== 'system') return mode;
    return this.systemLight() ? 'light' : 'dark';
  });

  constructor() {
    this.media.addEventListener('change', (e) => this.systemLight.set(e.matches));
    effect(() => this.apply(this.mode(), this.resolved()));
  }

  /** Automático → claro → escuro → automático. */
  public cycle() {
    const root = document.documentElement;
    root.classList.add('theme-anim');
    this.mode.set(NEXT[this.mode()]);
    setTimeout(() => root.classList.remove('theme-anim'), 350);

    try {
      if (this.mode() === 'system') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, this.mode());
    } catch {
      /* navegação privada sem localStorage: vale só nesta visita */
    }
  }

  private apply(mode: ThemeMode, resolved: 'light' | 'dark') {
    const root = document.documentElement;
    if (mode === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', mode);

    // cor da barra do navegador no celular
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
      const scheme = meta.media.includes('light') ? 'light' : 'dark';
      meta.content = mode === 'system' ? COLORS[scheme] : COLORS[resolved];
    });
  }
}

function readSaved(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
}
