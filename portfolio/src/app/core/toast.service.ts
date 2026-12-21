import { Injectable, signal } from '@angular/core';

export interface IToast {
  id: number;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

/** Avisos flutuantes (canto da tela) para o painel admin. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  public toasts = signal<IToast[]>([]);
  private seq = 0;

  public success(title: string, message?: string) {
    this.show({ type: 'success', title, message }, 4000);
  }

  public error(title: string, message?: string) {
    this.show({ type: 'error', title, message }, 8000);
  }

  public info(title: string, message?: string) {
    this.show({ type: 'info', title, message }, 4000);
  }

  public dismiss(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private show(toast: Omit<IToast, 'id'>, duration: number) {
    const id = ++this.seq;
    this.toasts.update((list) => [...list, { ...toast, id }]);
    setTimeout(() => this.dismiss(id), duration);
  }
}
