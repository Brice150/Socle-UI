import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, inject, input, output } from '@angular/core';

const CLOSE_DISTANCE = 120;
const CLOSE_RATIO = 0.25;
const FLICK_SPEED = 0.6;
const FLICK_MIN = 30;
const SETTLE_MS = 200;
const INTERACTIVE = 'button, a, input, textarea, select, [role="button"]';

/**
 * Sur mobile, une popup affichée en feuille se ferme en la faisant glisser
 * vers le bas depuis sa poignée ou son en-tête, comme dans les applications
 * natives. La feuille suit le doigt puis se referme au-delà d'un quart de
 * sa hauteur (ou sur un geste vif), sinon elle revient à sa place.
 */
@Directive({
  selector: '[uiSheetSwipe]',
  host: {
    '(pointerdown)': 'start($event)',
    '[class.sheet-swipe]': 'true',
  },
})
export class SheetSwipeDirective {
  readonly uiSheetSwipe = input.required<HTMLElement>();
  readonly sheetSwipeMedia = input('(max-width: 600px)');
  readonly sheetDismiss = output<void>();

  private readonly document = inject(DOCUMENT);
  private cleanup: (() => void) | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cleanup?.());
  }

  start(event: PointerEvent): void {
    const view = this.document.defaultView;

    if (
      !view ||
      this.cleanup ||
      (event.pointerType === 'mouse' && event.button !== 0) ||
      !view.matchMedia(this.sheetSwipeMedia()).matches ||
      (event.target as Element | null)?.closest(INTERACTIVE)
    ) {
      return;
    }

    const sheet = this.uiSheetSwipe();
    const base = sheet.style.transform;
    const startY = event.clientY;
    const startTime = performance.now();
    let offset = 0;

    sheet.style.transition = 'none';

    const move = (moveEvent: PointerEvent): void => {
      offset = Math.max(0, moveEvent.clientY - startY);
      sheet.style.transform = `${base} translateY(${offset}px)`.trim();
    };

    const end = (): void => {
      this.cleanup?.();

      const speed = offset / Math.max(performance.now() - startTime, 1);
      const closing =
        offset > Math.min(CLOSE_DISTANCE, sheet.offsetHeight * CLOSE_RATIO) ||
        (offset > FLICK_MIN && speed > FLICK_SPEED);

      sheet.style.transition = `transform ${SETTLE_MS}ms ease`;
      sheet.style.transform = closing
        ? `${base} translateY(100%)`.trim()
        : base;

      view.setTimeout(() => {
        sheet.style.transition = '';
        sheet.style.transform = base;

        if (closing) {
          this.sheetDismiss.emit();
        }
      }, SETTLE_MS);
    };

    view.addEventListener('pointermove', move, true);
    view.addEventListener('pointerup', end, true);
    view.addEventListener('pointercancel', end, true);
    this.cleanup = () => {
      view.removeEventListener('pointermove', move, true);
      view.removeEventListener('pointerup', end, true);
      view.removeEventListener('pointercancel', end, true);
      this.cleanup = null;
    };
  }
}
