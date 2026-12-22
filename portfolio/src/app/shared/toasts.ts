import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toasts',
  template: `
    <div class="stack" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.type" [attr.role]="t.type === 'error' ? 'alert' : 'status'">
          <span class="material-icons icon" aria-hidden="true">
            {{ t.type === 'success' ? 'check_circle' : t.type === 'error' ? 'error' : 'info' }}
          </span>
          <div class="text">
            <b>{{ t.title }}</b>
            @if (t.message) { <span>{{ t.message }}</span> }
          </div>
          <button type="button" (click)="toast.dismiss(t.id)" aria-label="Fechar aviso">
            <span class="material-icons">close</span>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .stack {
      position: fixed; right: 20px; bottom: 20px; z-index: 1000;
      display: grid; gap: 10px; width: min(380px, calc(100vw - 32px));
      padding-bottom: env(safe-area-inset-bottom);
    }
    .toast {
      display: flex; align-items: flex-start; gap: 12px; padding: 14px 12px 14px 16px;
      background: var(--surface-2); border: 1px solid var(--line-strong); border-left-width: 3px;
      border-radius: var(--radius-sm); box-shadow: 0 18px 50px -12px var(--shadow);
      animation: in 0.3s var(--ease);
    }
    .success { border-left-color: var(--primary); }
    .success .icon { color: var(--primary-text); }
    .error { border-left-color: var(--danger); }
    .error .icon { color: var(--danger); }
    .info .icon { color: var(--info); }
    .icon { font-size: 20px; }
    .text { display: grid; gap: 2px; flex: 1; min-width: 0; }
    b { font-size: 14px; font-weight: 500; color: var(--text-1); }
    .text span { font-size: 13px; color: var(--text-2); word-break: break-word; }
    button { padding: 0; color: var(--text-3); background: none; border: 0; cursor: pointer; }
    button:hover { color: var(--text-1); }
    button .material-icons { font-size: 18px; }
    @media (max-width: 600px) { .stack { right: 16px; left: 16px; bottom: 16px; width: auto; } }
    @keyframes in { from { opacity: 0; transform: translateY(10px); } }
  `,
})
export class Toasts {
  public toast = inject(ToastService);
}
