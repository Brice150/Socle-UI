import {
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

let nextTooltipId = 0;

export type TooltipPlacement = 'top' | 'bottom';

function accessibleName(element: HTMLElement): string {
  return (
    element.getAttribute('aria-label') ??
    element.textContent ??
    ''
  ).trim();
}

/**
 * Info-bulle sur un élément focusable : `<button uiTooltip="Archiver">`.
 * Elle apparaît au survol et au focus clavier, reste visible tant que le
 * pointeur la survole, se ferme avec Échap (RGAA 10.13), et est reliée à
 * l'élément par `aria-describedby`. Pour un bouton icône seule, gardez un
 * `aria-label` : l'info-bulle complète, elle ne nomme pas.
 */
@Directive({
  selector: '[uiTooltip]',
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'scheduleHide()',
    '(focusin)': 'show()',
    '(focusout)': 'hide()',
    '(keydown.escape)': 'hide()',
  },
})
export class TooltipDirective {
  readonly uiTooltip = input.required<string>();
  readonly tooltipPlacement = input<TooltipPlacement>('top');

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly id = `ui-tooltip-${nextTooltipId++}`;
  private bubble: HTMLElement | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.hide();
    }
  };

  constructor() {
    inject(DestroyRef).onDestroy(() => this.hide());
  }

  show(): void {
    clearTimeout(this.hideTimer);
    const text = this.uiTooltip();
    if (!text || this.bubble) {
      return;
    }
    const bubble = document.createElement('div');
    bubble.id = this.id;
    bubble.className = 'ui-tooltip';
    bubble.setAttribute('role', 'tooltip');
    bubble.textContent = text;
    bubble.addEventListener('mouseenter', () => clearTimeout(this.hideTimer));
    bubble.addEventListener('mouseleave', () => this.scheduleHide());
    document.body.appendChild(bubble);
    this.bubble = bubble;
    this.position(bubble);

    const element = this.host.nativeElement as HTMLElement;
    // Une info-bulle qui répète le nom accessible ne le décrit pas une
    // seconde fois aux lecteurs d'écran.
    if (text.trim() !== accessibleName(element)) {
      const described = element.getAttribute('aria-describedby');
      element.setAttribute(
        'aria-describedby',
        described ? `${described} ${this.id}` : this.id,
      );
    }
    document.addEventListener('keydown', this.onKeydown);
  }

  scheduleHide(): void {
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.hide(), 120);
  }

  hide(): void {
    clearTimeout(this.hideTimer);
    if (!this.bubble) {
      return;
    }
    this.bubble.remove();
    this.bubble = null;
    document.removeEventListener('keydown', this.onKeydown);

    const element = this.host.nativeElement as HTMLElement;
    const described = (element.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .filter((token) => token && token !== this.id)
      .join(' ');
    if (described) {
      element.setAttribute('aria-describedby', described);
    } else {
      element.removeAttribute('aria-describedby');
    }
  }

  private position(bubble: HTMLElement): void {
    const anchor = (
      this.host.nativeElement as HTMLElement
    ).getBoundingClientRect();
    const box = bubble.getBoundingClientRect();
    const gap = 8;
    let top =
      this.tooltipPlacement() === 'bottom'
        ? anchor.bottom + gap
        : anchor.top - box.height - gap;
    if (top < gap) {
      top = anchor.bottom + gap;
    }
    const left = Math.min(
      Math.max(gap, anchor.left + anchor.width / 2 - box.width / 2),
      window.innerWidth - box.width - gap,
    );
    bubble.style.top = `${top}px`;
    bubble.style.left = `${left}px`;
  }
}
