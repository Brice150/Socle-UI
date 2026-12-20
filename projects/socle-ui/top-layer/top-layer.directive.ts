import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

/**
 * Affiche un élément flottant au-dessus de toute la page, positionné par
 * rapport à l'écran même si un de ses parents est transformé.
 */
@Directive({
  selector: '[uiTopLayer]',
  host: { popover: 'manual' },
})
export class TopLayerDirective {
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => {
      if (this.element.isConnected) {
        this.element.showPopover?.();
      }
    });
  }
}
