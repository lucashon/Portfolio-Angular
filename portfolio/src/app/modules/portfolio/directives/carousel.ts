import { Directive, ElementRef, OnDestroy, afterNextRender, inject, signal } from '@angular/core';

/**
 * Carrossel feito à mão: o scroll é nativo (scroll-snap no CSS) e a diretiva
 * só controla as setas e a barra de progresso.
 * Uso: <ul class="carousel-track" appCarousel #c="carousel">
 */
@Directive({
  selector: '[appCarousel]',
  exportAs: 'carousel',
  host: {
    '(scroll)': 'update()',
    tabindex: '0',
  },
})
export class Carousel implements OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private observer?: ResizeObserver;

  public atStart = signal(true);
  public atEnd = signal(false);
  public thumbWidth = signal(100); // % visível
  public thumbLeft = signal(0); // % rolado

  constructor() {
    afterNextRender(() => {
      this.update();
      this.observer = new ResizeObserver(() => this.update());
      this.observer.observe(this.el);
    });
  }

  public update() {
    const { scrollLeft, scrollWidth, clientWidth } = this.el;
    this.atStart.set(scrollLeft <= 2);
    this.atEnd.set(scrollLeft + clientWidth >= scrollWidth - 2);
    this.thumbWidth.set((clientWidth / scrollWidth) * 100);
    this.thumbLeft.set((scrollLeft / scrollWidth) * 100);
  }

  // anda uma "página" (o que cabe na tela) para o lado escolhido
  public move(direction: 1 | -1) {
    this.el.scrollBy({ left: direction * this.el.clientWidth, behavior: 'smooth' });
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
