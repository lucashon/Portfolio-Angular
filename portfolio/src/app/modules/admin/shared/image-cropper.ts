import { Component, ElementRef, afterNextRender, computed, input, output, signal, viewChild } from '@angular/core';

/**
 * Tela de enquadramento: a pessoa arrasta e dá zoom dentro de um quadro com a
 * mesma proporção usada no site. O que fica dentro do quadro vira a imagem final
 * (webp), então o site não precisa cortar mais nada.
 *
 * Mouse: arrastar e roda do mouse. Celular: arrastar com um dedo, pinça com dois.
 */
@Component({
  selector: 'adm-image-cropper',
  host: { '(window:resize)': 'onResize()' },
  template: `
    <dialog #dialog (cancel)="$event.preventDefault(); cancel.emit()" aria-labelledby="crop-title">
      <div class="box">
        <header>
          <h2 id="crop-title">Enquadrar imagem</h2>
          <p>Arraste para posicionar e ajuste o zoom. O que está dentro do quadro é exatamente o que aparece no site.</p>
        </header>

        <div #stage class="stage" [style.aspect-ratio]="aspect()" [style.background-color]="background()"
          (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up($event)" (pointercancel)="up($event)"
          (wheel)="wheel($event)">
          @if (ready()) {
            <img [src]="src()" alt="" draggable="false"
              [style.width.px]="natW * scale()" [style.height.px]="natH * scale()"
              [style.transform]="'translate(' + x() + 'px, ' + y() + 'px)'" />
          } @else if (!error()) {
            <span class="msg">carregando…</span>
          }
          <span class="thirds" aria-hidden="true"></span>
        </div>

        @if (error()) {
          <p class="err">{{ error() }}</p>
        } @else {
          <div class="zoom">
            <span class="material-icons" aria-hidden="true">zoom_out</span>
            <input type="range" aria-label="Zoom" step="any" [min]="minScale()" [max]="maxScale()" [value]="scale()"
              (input)="zoomTo(+$any($event.target).value)" />
            <span class="material-icons" aria-hidden="true">zoom_in</span>
          </div>
          <div class="presets">
            <button type="button" class="btn btn-secondary btn-sm" (click)="fill()">Preencher o quadro</button>
            <button type="button" class="btn btn-secondary btn-sm" (click)="fit()">Mostrar imagem inteira</button>
          </div>
          <p class="hint">Zoom: {{ zoomLabel() }}% · saída {{ outW() }}×{{ outH() }} px</p>
        }

        <footer>
          <button type="button" class="btn btn-secondary btn-sm" (click)="cancel.emit()">Cancelar</button>
          <button type="button" class="btn btn-primary btn-sm" [disabled]="!ready() || working()" (click)="confirm()">
            {{ working() ? 'Gerando…' : 'Usar este enquadramento' }}
          </button>
        </footer>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      width: min(720px, calc(100vw - 24px));
      max-height: calc(100dvh - 24px);
      padding: 0;
      color: var(--text-1);
      background: var(--surface-1);
      border: 1px solid var(--line-strong);
      border-radius: var(--radius);
      overflow: auto;
    }
    dialog::backdrop { background: var(--overlay); backdrop-filter: blur(4px); }
    .box { display: grid; gap: 14px; padding: 18px; }
    h2 { font-size: 18px; }
    header p, .hint { margin-top: 4px; font-size: 13px; color: var(--text-2); }
    .hint { margin: 0; font: 11px var(--font-mono); color: var(--text-3); text-align: center; }
    .stage {
      position: relative;
      overflow: hidden;
      border-radius: var(--radius-sm);
      outline: 2px solid var(--primary);
      outline-offset: 2px;
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .stage:active { cursor: grabbing; }
    .stage img {
      position: absolute;
      top: 0;
      left: 0;
      max-width: none;
      transform-origin: 0 0;
      pointer-events: none;
    }
    /* linhas dos terços, para ajudar a centralizar */
    .thirds {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(90deg, transparent calc(33.33% - 0.5px), rgba(255, 255, 255, 0.45) 0, rgba(255, 255, 255, 0.45) calc(33.33% + 0.5px), transparent 0, transparent calc(66.66% - 0.5px), rgba(255, 255, 255, 0.45) 0, rgba(255, 255, 255, 0.45) calc(66.66% + 0.5px), transparent 0),
        linear-gradient(180deg, transparent calc(33.33% - 0.5px), rgba(255, 255, 255, 0.45) 0, rgba(255, 255, 255, 0.45) calc(33.33% + 0.5px), transparent 0, transparent calc(66.66% - 0.5px), rgba(255, 255, 255, 0.45) 0, rgba(255, 255, 255, 0.45) calc(66.66% + 0.5px), transparent 0);
      mix-blend-mode: difference;
    }
    .msg { position: absolute; inset: 0; display: grid; place-items: center; font: 12px var(--font-mono); color: var(--text-3); }
    .zoom { display: flex; align-items: center; gap: 10px; color: var(--text-3); }
    .zoom input { flex: 1; accent-color: var(--primary); }
    .presets { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
    footer { display: flex; justify-content: flex-end; gap: 8px; padding-top: 4px; border-top: 1px solid var(--line); }
    .err { color: var(--danger); font-size: 13px; }
    @media (max-width: 600px) {
      .box { padding: 14px; }
      footer .btn { flex: 1; padding-block: 11px; }
    }
  `,
})
export class ImageCropper {
  public src = input.required<string>();
  public aspect = input.required<number>(); // largura / altura (16/10, 4/5…)
  public outputWidth = input(1600); // largura máxima do arquivo final
  public done = output<File>();
  public cancel = output<void>();

  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');

  public natW = 0;
  public natH = 0;
  private img?: HTMLImageElement;
  private stageW = 0;
  private stageH = 0;
  private pointers = new Map<number, { x: number; y: number }>();

  public ready = signal(false);
  public working = signal(false);
  public error = signal('');
  public background = signal('#ffffff');
  public scale = signal(1);
  public x = signal(0);
  public y = signal(0);
  private cover = signal(1);
  private contain = signal(1);

  public minScale = computed(() => this.contain());
  public maxScale = computed(() => this.cover() * 4);
  public zoomLabel = computed(() => Math.round((this.scale() / this.cover()) * 100));
  /** Tamanho do arquivo final: nunca maior que os pixels reais que cabem no quadro. */
  public outW = computed(() => {
    const visible = this.stageW / this.scale(); // pixels originais na largura do quadro
    return Math.round(Math.max(320, Math.min(this.outputWidth(), visible)));
  });
  public outH = computed(() => Math.round(this.outW() / this.aspect()));

  constructor() {
    afterNextRender(() => {
      this.dialog().nativeElement.showModal();
      this.load();
    });
  }

  private async load() {
    const img = new Image();
    if (!/^(blob|data):/.test(this.src())) img.crossOrigin = 'anonymous'; // precisa para exportar no canvas
    img.src = this.src();
    try {
      await img.decode();
    } catch {
      this.error.set('Não foi possível abrir esta imagem para enquadrar. Envie o arquivo de novo pelo botão Enviar.');
      return;
    }
    this.img = img;
    this.natW = img.naturalWidth;
    this.natH = img.naturalHeight;
    this.background.set(cornerColor(img));
    this.measure();
    this.fill();
    this.ready.set(true);
  }

  private measure() {
    const rect = this.stage().nativeElement.getBoundingClientRect();
    this.stageW = rect.width;
    this.stageH = rect.height;
    this.cover.set(Math.max(this.stageW / this.natW, this.stageH / this.natH));
    this.contain.set(Math.min(this.stageW / this.natW, this.stageH / this.natH));
  }

  /** Imagem cobre o quadro todo, centralizada. */
  public fill() {
    this.place(this.cover());
  }

  /** Imagem inteira visível; as sobras ganham a cor do canto da imagem. */
  public fit() {
    this.place(this.contain());
  }

  private place(scale: number) {
    this.scale.set(scale);
    this.x.set((this.stageW - this.natW * scale) / 2);
    this.y.set((this.stageH - this.natH * scale) / 2);
  }

  /** Zoom mantendo parado o ponto sob o cursor (ou o centro do quadro). */
  public zoomTo(next: number, cx = this.stageW / 2, cy = this.stageH / 2) {
    const s = Math.min(this.maxScale(), Math.max(this.minScale(), next));
    const ratio = s / this.scale();
    this.scale.set(s);
    this.panTo(cx - (cx - this.x()) * ratio, cy - (cy - this.y()) * ratio);
  }

  /** Move a imagem sem deixar ela sair do quadro. */
  private panTo(x: number, y: number) {
    const w = this.natW * this.scale();
    const h = this.natH * this.scale();
    this.x.set(w <= this.stageW ? clamp(x, 0, this.stageW - w) : clamp(x, this.stageW - w, 0));
    this.y.set(h <= this.stageH ? clamp(y, 0, this.stageH - h) : clamp(y, this.stageH - h, 0));
  }

  public down(e: PointerEvent) {
    if (!this.ready()) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }

  public move(e: PointerEvent) {
    const prev = this.pointers.get(e.pointerId);
    if (!prev) return;

    if (this.pointers.size === 1) {
      this.panTo(this.x() + e.clientX - prev.x, this.y() + e.clientY - prev.y);
    } else if (this.pointers.size === 2) {
      // pinça: compara a distância entre os dois dedos antes e depois
      const [a, b] = [...this.pointers.entries()].map(([id, p]) => (id === e.pointerId ? { x: e.clientX, y: e.clientY } : p));
      const [pa, pb] = [...this.pointers.values()];
      const before = Math.hypot(pa.x - pb.x, pa.y - pb.y);
      const after = Math.hypot(a.x - b.x, a.y - b.y);
      const rect = this.stage().nativeElement.getBoundingClientRect();
      if (before > 0) this.zoomTo(this.scale() * (after / before), (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
    }
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }

  public up(e: PointerEvent) {
    this.pointers.delete(e.pointerId);
  }

  public wheel(e: WheelEvent) {
    if (!this.ready()) return;
    e.preventDefault();
    const rect = this.stage().nativeElement.getBoundingClientRect();
    this.zoomTo(this.scale() * Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
  }

  /** Mantém o mesmo enquadramento se a janela mudar de tamanho (ex.: girar o celular). */
  public onResize() {
    if (!this.ready()) return;
    const oldW = this.stageW;
    this.measure();
    const r = this.stageW / oldW;
    this.scale.set(this.scale() * r);
    this.panTo(this.x() * r, this.y() * r);
  }

  public async confirm() {
    if (!this.img) return;
    this.working.set(true);
    try {
      const w = this.outW();
      const h = this.outH();
      const f = w / this.stageW;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = this.background();
      ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.img, this.x() * f, this.y() * f, this.natW * this.scale() * f, this.natH * this.scale() * f);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
      if (!blob) throw new Error('O navegador não conseguiu gerar a imagem.');
      this.done.emit(new File([blob], `enquadrada-${Date.now()}.webp`, { type: 'image/webp' }));
    } catch (e) {
      this.error.set('Não foi possível gerar a imagem: ' + (e as Error).message);
    } finally {
      this.working.set(false);
    }
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/** Cor do canto superior esquerdo: preenche as sobras quando a imagem não cobre o quadro. */
function cornerColor(img: HTMLImageElement): string {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  } catch {
    return '#ffffff';
  }
}
