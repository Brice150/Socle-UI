import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { UI_ASSISTANT } from '@brice150/socle-ui';

export interface MenuItem {
  value: string;
  label: string;
  icon?: string;
  danger?: boolean;
  prompt?: string;
}

export type MenuPlacement = 'below' | 'above';

export type MenuAlign = 'start' | 'end';

let nextMenuId = 0;

@Component({
  selector: 'ui-menu',
  imports: [OverlayModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuComponent {
  readonly items = input.required<MenuItem[]>();
  readonly icon = input('bx-dots-vertical-rounded');
  readonly label = input('Ouvrir le menu');
  readonly text = input('');
  readonly triggerClass = input('ui-btn ui-btn-icon ui-btn-sm');
  readonly placement = input<MenuPlacement>('below');
  readonly align = input<MenuAlign>('start');
  readonly action = output<MenuItem>();

  private assistant = inject(UI_ASSISTANT, { optional: true });

  /** Les entrées confiées à l'assistant disparaissent sans assistant branché. */
  readonly visibleItems = computed(() =>
    this.assistant ? this.items() : this.items().filter((item) => !item.prompt),
  );

  readonly panelId = `ui-menu-panel-${nextMenuId++}`;
  private readonly trigger =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  readonly open = signal(false);

  readonly positions = computed<ConnectedPosition[]>(() => {
    const align = this.align();
    const flipped: MenuAlign = align === 'start' ? 'end' : 'start';
    const above = this.placement() === 'above';

    const at = (x: MenuAlign, top: boolean): ConnectedPosition => ({
      originX: x,
      originY: top ? 'top' : 'bottom',
      overlayX: x,
      overlayY: top ? 'bottom' : 'top',
      offsetY: top ? -6 : 6,
    });

    return [
      at(align, above),
      at(flipped, above),
      at(align, !above),
      at(flipped, !above),
    ];
  });

  toggle(): void {
    this.open.update((open) => !open);
  }

  /** Ferme le menu ; `restoreFocus` rend le focus au bouton qui l'a ouvert,
   * pour que la navigation au clavier reprenne là où elle était. */
  close(restoreFocus = false): void {
    this.open.set(false);

    if (restoreFocus) {
      this.trigger()?.nativeElement.focus();
    }
  }

  /** À l'ouverture, le focus va sur la première entrée (motif ARIA « menu »). */
  onAttach(): void {
    setTimeout(() => this.focusItem(0));
  }

  onKeydown(event: KeyboardEvent): void {
    const items = this.itemElements();
    const current = items.indexOf(document.activeElement as HTMLElement);

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.close(true);
        return;
      case 'Tab':
        this.close();
        return;
      case 'ArrowDown':
        event.preventDefault();
        this.focusItem(current < 0 ? 0 : (current + 1) % items.length);
        return;
      case 'ArrowUp':
        event.preventDefault();
        this.focusItem(
          current < 0
            ? items.length - 1
            : (current - 1 + items.length) % items.length,
        );
        return;
      case 'Home':
        event.preventDefault();
        this.focusItem(0);
        return;
      case 'End':
        event.preventDefault();
        this.focusItem(items.length - 1);
        return;
    }
  }

  pick(item: MenuItem): void {
    this.close(true);

    if (item.prompt) {
      this.assistant?.ask(item.prompt);
      return;
    }

    this.action.emit(item);
  }

  private itemElements(): HTMLElement[] {
    const panel = this.panel()?.nativeElement;
    return panel
      ? Array.from(panel.querySelectorAll<HTMLElement>('[role="menuitem"]'))
      : [];
  }

  private focusItem(index: number): void {
    this.itemElements()[index]?.focus();
  }
}
