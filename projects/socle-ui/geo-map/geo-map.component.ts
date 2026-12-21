import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UI_COUNTRY_NAME } from '@brice150/socle-ui';
import { SpinnerComponent } from '@brice150/socle-ui/spinner';
import { shiftHue } from '@brice150/socle-ui/utils';
import { CountryShape, WorldMapService } from './world-map.service';

export type GeoTone = 'visited' | 'lived' | 'wishlist' | 'neutral';

export interface GeoMapPoint {
  id: string;
  latitude: number;
  longitude: number;
  tone: GeoTone;
  title: string;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DrawnShape {
  id: string;
  d: string;
  fill: string;
  title: string;
  focused: boolean;
  clickable: boolean;
}

interface DrawnPoint {
  id: string;
  cx: number;
  cy: number;
  fill: string;
  title: string;
}

interface GeoHint {
  x: number;
  y: number;
  lines: string[];
}

const WORLD: Box = { x: 0, y: 0, w: 360, h: 180 };
/** Emprise de chaque région (degrés), pour cadrer la carte sur un continent. */
export interface GeoBounds {
  west: number;
  east: number;
  south: number;
  north: number;
}

export const GEO_REGIONS: Record<string, GeoBounds> = {
  Europe: { west: -25, east: 45, south: 34, north: 71 },
  Asie: { west: 25, east: 150, south: -11, north: 56 },
  Afrique: { west: -20, east: 55, south: -36, north: 38 },
  Amérique: { west: -170, east: -30, south: -56, north: 75 },
  Océanie: { west: 110, east: 180, south: -48, north: 2 },
};
const MAX_ZOOM = 8;
const PADDING = 0.08;
const NEUTRAL = 'rgba(128, 128, 128, 0.4)';
const DEFAULT_ACCENT = '#0088ff';

@Component({
  selector: 'ui-geo-map',
  imports: [SpinnerComponent],
  templateUrl: './geo-map.component.html',
  styleUrl: './geo-map.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeoMapComponent {
  private worldMapService = inject(WorldMapService);
  private countryName = inject(UI_COUNTRY_NAME);
  private destroyRef = inject(DestroyRef);

  readonly tones = input<Record<string, GeoTone>>({});
  readonly titles = input<Record<string, string>>({});
  readonly points = input<GeoMapPoint[]>([]);
  readonly focus = input('');
  /** Région cadrée (clé de `GEO_REGIONS`), ou toute la carte. */
  readonly region = input('');
  readonly label = input('Carte');
  readonly interactive = input(true);

  readonly selectCity = output<string>();
  readonly selectCountry = output<string>();

  /** Chargement des formes des pays : `loading`, `ready` ou `error`. */
  readonly status = this.worldMapService.status;
  readonly fullscreen = signal(false);
  readonly hint = signal<GeoHint | null>(null);

  private readonly container =
    viewChild.required<ElementRef<HTMLElement>>('container');
  private readonly view = signal<Box | null>(null);
  private readonly shapes = toSignal(this.worldMapService.getShapes(), {
    initialValue: {} as Record<string, CountryShape>,
  });

  get visitedColor(): string {
    return this.tokenAccent();
  }

  get wishlistColor(): string {
    return shiftHue(this.visitedColor, 60);
  }

  get livedColor(): string {
    return shiftHue(this.visitedColor, 180);
  }

  private readonly plainBox = computed<Box>(() => {
    const focus = this.focus();
    const region = GEO_REGIONS[this.region()];

    if (!focus) {
      return region ? this.regionBox(region) : WORLD;
    }

    const box = this.shapes()[focus]?.b;
    const bounds = box
      ? { minX: box[0], minY: box[1], maxX: box[2], maxY: box[3] }
      : { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };

    for (const point of this.points()) {
      bounds.minX = Math.min(bounds.minX, point.longitude + 180);
      bounds.maxX = Math.max(bounds.maxX, point.longitude + 180);
      bounds.minY = Math.min(bounds.minY, 90 - point.latitude);
      bounds.maxY = Math.max(bounds.maxY, 90 - point.latitude);
    }

    if (!Number.isFinite(bounds.minX)) {
      return WORLD;
    }

    return {
      x: bounds.minX,
      y: bounds.minY,
      w: Math.max(bounds.maxX - bounds.minX, 0.5),
      h: Math.max(bounds.maxY - bounds.minY, 0.5),
    };
  });

  private readonly zoomed = computed(
    () => !!this.focus() || !!GEO_REGIONS[this.region()],
  );

  readonly scaleX = computed(() => {
    if (!this.zoomed()) {
      return 1;
    }

    const box = this.plainBox();
    const latitude = 90 - (box.y + box.h / 2);

    return Math.max(Math.cos((latitude * Math.PI) / 180), 0.25);
  });

  readonly baseBox = computed<Box>(() => {
    const box = this.plainBox();
    const scale = this.scaleX();
    const width = box.w * scale;
    const padding = this.zoomed() ? Math.max(width, box.h) * PADDING : 0;

    return {
      x: box.x * scale - padding,
      y: box.y - padding,
      w: width + padding * 2,
      h: box.h + padding * 2,
    };
  });

  readonly currentBox = computed<Box>(() => this.view() ?? this.baseBox());

  readonly viewBox = computed(() => {
    const box = this.currentBox();

    return `${box.x} ${box.y} ${box.w} ${box.h}`;
  });

  readonly aspect = computed(() => {
    const box = this.baseBox();

    return box.w / box.h;
  });

  readonly shapeTransform = computed(() => `scale(${this.scaleX()} 1)`);

  readonly pointRadius = computed(() => this.currentBox().w / 110);

  readonly drawnShapes = computed<DrawnShape[]>(() => {
    const tones = this.tones();
    const titles = this.titles();
    const focus = this.focus();
    const palette = this.palette();

    return Object.entries(this.shapes()).map(([id, shape]) => ({
      id,
      d: shape.d,
      fill: palette[tones[id] ?? 'neutral'],
      title: titles[id] ?? this.countryName(id) ?? '',
      focused: id === focus,
      clickable: this.interactive() && !!tones[id] && id !== focus,
    }));
  });

  readonly drawnPoints = computed<DrawnPoint[]>(() => {
    const scale = this.scaleX();
    const palette = this.palette();

    return this.points().map((point) => ({
      id: point.id,
      cx: (point.longitude + 180) * scale,
      cy: 90 - point.latitude,
      fill: palette[point.tone],
      title: point.title,
    }));
  });

  constructor() {
    effect(() => {
      this.baseBox();
      untracked(() => this.view.set(null));
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('fullscreenchange', this.onFullscreenChange);
      this.destroyRef.onDestroy(() =>
        document.removeEventListener(
          'fullscreenchange',
          this.onFullscreenChange,
        ),
      );
    }
  }

  private tokenAccent(): string {
    if (typeof getComputedStyle === 'undefined') {
      return DEFAULT_ACCENT;
    }

    return (
      getComputedStyle(document.documentElement)
        .getPropertyValue('--accent-color')
        .trim() || DEFAULT_ACCENT
    );
  }

  private palette(): Record<GeoTone, string> {
    const visited = this.visitedColor;

    return {
      visited,
      lived: shiftHue(visited, 180),
      wishlist: shiftHue(visited, 60),
      neutral: NEUTRAL,
    };
  }

  toggleFullscreen(): void {
    const element = this.container().nativeElement;

    if (typeof document === 'undefined') {
      return;
    }

    if (!element.requestFullscreen) {
      this.fullscreen.update((open) => !open);
      this.view.set(null);
      return;
    }

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      element.requestFullscreen();
    }
  }

  onWheel(event: WheelEvent): void {
    if (!this.fullscreen()) {
      return;
    }

    event.preventDefault();
    this.zoomAt(
      event.deltaY < 0 ? 1.15 : 1 / 1.15,
      event.clientX,
      event.clientY,
    );
  }

  onPointerDown(event: PointerEvent): void {
    this.dragged = false;
    this.touch = event.pointerType === 'touch';

    if (!this.fullscreen() || event.button !== 0) {
      return;
    }

    this.dragging = { x: event.clientX, y: event.clientY };
    (event.target as Element).setPointerCapture?.(event.pointerId);
  }

  pickCountry(shape: DrawnShape, event?: Event): void {
    if (shape.clickable && !this.dragged && !(event && this.touch)) {
      this.selectCountry.emit(shape.id);
    }
  }

  pickPoint(point: DrawnPoint, event?: Event): void {
    if (this.interactive() && !this.dragged && !(event && this.touch)) {
      this.selectCity.emit(point.id);
    }
  }

  onPointerMove(event: PointerEvent): void {
    this.trackHint(event);

    if (!this.dragging) {
      return;
    }

    const unit = this.unitPerPixel();
    this.dragged = true;
    this.moveBy(
      (this.dragging.x - event.clientX) * unit.x,
      (this.dragging.y - event.clientY) * unit.y,
    );
    this.dragging = { x: event.clientX, y: event.clientY };
  }

  onPointerUp(event: PointerEvent): void {
    if (this.touch && !this.dragged) {
      this.trackHint(event);
    }

    this.dragging = null;
    (event.target as Element).releasePointerCapture?.(event.pointerId);
  }

  onTouchMove(event: TouchEvent): void {
    if (!this.fullscreen() || event.touches.length !== 2) {
      this.pinch = 0;
      return;
    }

    event.preventDefault();

    const [first, second] = [event.touches[0], event.touches[1]];
    const distance = Math.hypot(
      first.clientX - second.clientX,
      first.clientY - second.clientY,
    );

    if (this.pinch > 0) {
      this.zoomAt(
        distance / this.pinch,
        (first.clientX + second.clientX) / 2,
        (first.clientY + second.clientY) / 2,
      );
    }

    this.pinch = distance;
  }

  onTouchEnd(): void {
    this.pinch = 0;
  }

  onPointerLeave(): void {
    if (!this.touch) {
      this.clearHint();
    }
  }

  clearHint(): void {
    if (this.hint()) {
      this.hint.set(null);
    }
  }

  private trackHint(event: PointerEvent): void {
    const title =
      (event.target as Element | null)?.getAttribute?.('data-geo-title') ?? '';

    if (!title || this.dragging) {
      this.clearHint();
      return;
    }

    const rect = this.container().nativeElement.getBoundingClientRect();
    const margin = Math.min(90, rect.width / 2);

    this.hint.set({
      x: Math.min(
        Math.max(event.clientX - rect.left, margin),
        rect.width - margin,
      ),
      y: event.clientY - rect.top,
      lines: title.split('\n'),
    });
  }

  private dragging: { x: number; y: number } | null = null;
  private dragged = false;
  private touch = false;
  private pinch = 0;

  private onFullscreenChange = (): void => {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (mode: string) => Promise<void>;
      unlock?: () => void;
    };
    const open = document.fullscreenElement === this.container().nativeElement;

    if (open) {
      orientation?.lock?.('landscape').catch(() => undefined);
    } else {
      orientation?.unlock?.();
    }

    this.fullscreen.set(open);
    this.view.set(null);
  };

  private unitPerPixel(): { x: number; y: number } {
    const rect = this.container().nativeElement.getBoundingClientRect();
    const box = this.currentBox();
    const scale = Math.max(box.w / rect.width, box.h / rect.height);

    return { x: scale, y: scale };
  }

  private regionBox(bounds: GeoBounds): Box {
    const { west, east, south, north } = bounds;

    return { x: west + 180, y: 90 - north, w: east - west, h: north - south };
  }

  private zoomAt(factor: number, clientX: number, clientY: number): void {
    const base = this.baseBox();
    const box = this.currentBox();
    const width = Math.min(base.w, Math.max(base.w / MAX_ZOOM, box.w / factor));
    const ratio = width / box.w;

    if (ratio === 1) {
      return;
    }

    const rect = this.container().nativeElement.getBoundingClientRect();
    const unit = this.unitPerPixel();
    const anchorX =
      box.x + box.w / 2 + (clientX - rect.left - rect.width / 2) * unit.x;
    const anchorY =
      box.y + box.h / 2 + (clientY - rect.top - rect.height / 2) * unit.y;

    this.setBox({
      x: anchorX - (anchorX - box.x) * ratio,
      y: anchorY - (anchorY - box.y) * ratio,
      w: width,
      h: box.h * ratio,
    });
  }

  private moveBy(dx: number, dy: number): void {
    const box = this.currentBox();

    this.setBox({ ...box, x: box.x + dx, y: box.y + dy });
  }

  private setBox(box: Box): void {
    const base = this.baseBox();

    this.view.set({
      w: box.w,
      h: box.h,
      x: Math.min(Math.max(box.x, base.x), base.x + base.w - box.w),
      y: Math.min(Math.max(box.y, base.y), base.y + base.h - box.h),
    });
  }
}
