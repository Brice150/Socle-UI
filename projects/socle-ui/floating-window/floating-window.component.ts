import {
  CdkDragEnd,
  DragDropModule,
  DragRef,
  Point,
} from '@angular/cdk/drag-drop';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { SheetSwipeDirective } from '@brice150/socle-ui/sheet-swipe';
import { LayerUtility, ScrollLockUtility } from '@brice150/socle-ui/utils';

const COMPACT_QUERY = '(max-width: 600px)';
const SHEET_RATIO = 0.88;
const EDGE = 14;

export type FloatingWindowAnchor = 'bottom' | 'top';

@Component({
  selector: 'ui-floating-window',
  imports: [DragDropModule, SheetSwipeDirective],
  templateUrl: './floating-window.component.html',
  styleUrl: './floating-window.component.css',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatingWindowComponent {
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly eyebrow = input<string>();
  readonly icon = input('bx-window');
  readonly width = input(390);
  readonly height = input(580);
  readonly anchor = input<FloatingWindowAnchor>('bottom');
  readonly expanded = input(false);
  readonly closed = output<void>();

  readonly compact = signal(false);
  readonly position = signal({ x: 0, y: 0 });
  readonly layer = signal(LayerUtility.next());
  readonly sheetHeight = signal<number | null>(null);
  readonly keyboardInset = signal(0);
  readonly dragging = signal(false);

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private locked = false;
  private readonly frame = viewChild<ElementRef<HTMLElement>>('frame');
  private grab: Point = { x: 0, y: 0 };

  private readonly onViewportResize = (): void => {
    const viewport = window.visualViewport;

    if (!viewport) {
      return;
    }

    this.sheetHeight.set(Math.round(viewport.height * SHEET_RATIO));
    this.keyboardInset.set(
      Math.max(
        0,
        Math.round(window.innerHeight - viewport.height - viewport.offsetTop),
      ),
    );

    if (!this.compact() && !this.dragging()) {
      this.position.set(this.insideViewport(this.position()));
    }
  };

  constructor() {
    if (this.isBrowser) {
      const media = window.matchMedia(COMPACT_QUERY);
      const onChange = (): void => this.compact.set(media.matches);

      onChange();
      media.addEventListener('change', onChange);
      window.visualViewport?.addEventListener('resize', this.onViewportResize);
      window.visualViewport?.addEventListener('scroll', this.onViewportResize);
      this.onViewportResize();

      inject(DestroyRef).onDestroy(() => {
        media.removeEventListener('change', onChange);
        window.visualViewport?.removeEventListener(
          'resize',
          this.onViewportResize,
        );
        window.visualViewport?.removeEventListener(
          'scroll',
          this.onViewportResize,
        );
      });
    }

    effect(() => {
      if (this.compact() || this.expanded()) {
        this.position.set({ x: 0, y: 0 });
      }
    });

    effect(() => {
      if (this.open()) {
        this.bringToFront();
      }
    });

    // Sur telephone la fenetre devient un volet : la page derriere ne doit
    // plus defiler tant qu'il est ouvert.
    effect(() => {
      const lock = this.isBrowser && this.open() && this.compact();

      if (lock === this.locked) {
        return;
      }

      this.locked = lock;

      if (lock) {
        ScrollLockUtility.lock(this.document);
      } else {
        ScrollLockUtility.unlock(this.document);
      }
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.locked) {
        this.locked = false;
        ScrollLockUtility.unlock(this.document);
      }
    });
  }

  bringToFront(): void {
    this.layer.set(LayerUtility.next());
  }

  onPointerDown(event: PointerEvent): void {
    this.bringToFront();

    const rect = this.frame()?.nativeElement.getBoundingClientRect();

    if (rect) {
      this.grab = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }
  }

  readonly constrainPosition = (
    point: Point,
    dragRef: DragRef,
    dimensions: DOMRect,
  ): Point => {
    const maxX = Math.max(EDGE, window.innerWidth - EDGE - dimensions.width);
    const maxY = Math.max(EDGE, window.innerHeight - EDGE - dimensions.height);

    return {
      x: Math.min(Math.max(point.x - this.grab.x, EDGE), maxX),
      y: Math.min(Math.max(point.y - this.grab.y, EDGE), maxY),
    };
  };

  onDragStarted(): void {
    this.dragging.set(true);
  }

  onDragEnded(event: CdkDragEnd): void {
    this.dragging.set(false);
    this.position.set(this.insideViewport(event.source.getFreeDragPosition()));
  }

  private insideViewport(position: Point): Point {
    const rect = this.frame()?.nativeElement.getBoundingClientRect();

    if (!rect?.width || !rect.height) {
      return position;
    }

    const maxLeft = window.innerWidth - rect.width - EDGE;
    const maxTop = window.innerHeight - rect.height - EDGE;

    return {
      x: position.x + this.shift(rect.left, maxLeft),
      y: position.y + this.shift(rect.top, maxTop),
    };
  }

  private shift(current: number, max: number): number {
    if (current < EDGE) {
      return EDGE - current;
    }

    return current > max ? Math.min(0, max - current) : 0;
  }

  close(): void {
    this.open.set(false);
    this.closed.emit();
  }
}
