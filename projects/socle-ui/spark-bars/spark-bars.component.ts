import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { formatLocaleString } from '@brice150/socle-ui/utils';

const MIN_LABEL_GAP = 9;
const LABEL_CHAR_PX = 6;
const LABEL_PADDING_PX = 8;
const TIMED_PADDING = 2;

export type SparkBarsTone = 'accent' | 'success' | 'warning' | 'danger';

export interface SparkBarsSeries {
  label: string;
  color: string;
  values: (number | null | undefined)[];
}

export interface SparkBarsBand {
  from: number;
  to: number;
  color: string;
  label?: string;
}

export interface SparkBarsMark {
  index: number;
  label: string;
  color: string;
}

@Component({
  selector: 'ui-spark-bars',
  imports: [],
  templateUrl: './spark-bars.component.html',
  styleUrl: './spark-bars.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SparkBarsComponent {
  readonly values = input<number[]>([]);
  readonly series = input<SparkBarsSeries[]>([]);
  readonly lines = input<SparkBarsSeries[]>([]);
  readonly hiddenLabels = input<string[]>([]);
  readonly labels = input<string[]>([]);
  readonly height = input(48);
  readonly tone = input<SparkBarsTone>('accent');
  readonly highlightLast = input(false);
  readonly unit = input('');
  readonly scale = input(false);
  readonly gridLines = input(3);
  readonly labelStep = input(1);
  readonly floor = input(0);
  readonly ceiling = input<number | null>(null);
  readonly bands = input<SparkBarsBand[]>([]);
  readonly marks = input<SparkBarsMark[]>([]);
  readonly xTitle = input('');
  readonly yTitle = input('');
  readonly decimals = input(0);
  readonly positions = input<number[]>([]);
  /** Données en cours de chargement : un squelette remplace le graphique. */
  readonly loading = input(false);
  /** Texte affiché quand il n'y a aucune valeur. */
  readonly emptyText = input('Aucune donnée');

  readonly active = signal<number | null>(null);
  readonly activeSegment = signal<string | null>(null);
  readonly plotWidth = signal(0);

  readonly plotHeight = computed(
    () => `var(--chart-height, ${this.height()}px)`,
  );

  private readonly plot = viewChild<ElementRef<HTMLElement>>('plot');

  constructor() {
    // Le graphique n'est dessiné qu'une fois chargé et non vide : on suit
    // la largeur du tracé dès qu'il apparaît.
    effect((onCleanup) => {
      const element = this.plot()?.nativeElement;

      if (!element || typeof ResizeObserver === 'undefined') {
        return;
      }

      const observer = new ResizeObserver(([entry]) =>
        this.plotWidth.set(Math.round(entry.contentRect.width)),
      );
      observer.observe(element);
      onCleanup(() => observer.disconnect());
    });
  }

  readonly stacked = computed(() => this.series().length > 0);

  readonly hasBars = computed(() => this.stacked() || this.values().length > 0);

  /** Ni barres ni courbes : le graphique laisse place à un état vide. */
  readonly isEmpty = computed(
    () => !this.hasBars() && this.lines().length === 0,
  );

  readonly visibleSeries = computed(() =>
    this.series().filter((entry) => !this.hiddenLabels().includes(entry.label)),
  );

  readonly visibleLines = computed(() =>
    this.lines().filter((entry) => !this.hiddenLabels().includes(entry.label)),
  );

  readonly pointCount = computed(() =>
    Math.max(
      this.values().length,
      this.labels().length,
      0,
      ...this.series().map((entry) => entry.values.length),
      ...this.lines().map((entry) => entry.values.length),
    ),
  );

  readonly timed = computed(
    () => this.positions().length > 1 && !this.hasBars(),
  );

  readonly xs = computed(() => {
    const count = this.pointCount();

    if (!this.timed()) {
      return Array.from({ length: count }, (unused, index) =>
        count === 1 ? 50 : ((index + 0.5) / count) * 100,
      );
    }

    const positions = this.positions();
    const first = Math.min(...positions);
    const span = Math.max(...positions) - first;

    return Array.from({ length: count }, (unused, index) =>
      span > 0
        ? TIMED_PADDING +
          (((positions[index] ?? first) - first) / span) *
            (100 - TIMED_PADDING * 2)
        : 50,
    );
  });

  readonly totals = computed(() => {
    const count = this.pointCount();

    if (!this.stacked()) {
      const values = this.values();

      return Array.from({ length: count }, (unused, index) =>
        this.hasBars() ? (values[index] ?? 0) : 0,
      );
    }

    const visible = this.visibleSeries();

    return Array.from({ length: count }, (unused, index) =>
      visible.reduce((sum, entry) => sum + (entry.values[index] ?? 0), 0),
    );
  });

  readonly max = computed(() => {
    const ceiling = this.ceiling();

    if (ceiling !== null) {
      return Math.max(ceiling, this.floor() + 1);
    }

    return Math.max(
      this.floor(),
      0,
      ...this.totals(),
      ...this.visibleLines().flatMap((entry) =>
        entry.values.filter((value): value is number => value != null),
      ),
    );
  });

  readonly bandRects = computed(() => {
    const clamp = (value: number) => Math.min(Math.max(value, 0), 100);

    return this.bands()
      .map((band) => {
        const bottom = clamp(this.ratioFor(band.from) * 100);
        const top = clamp(this.ratioFor(band.to) * 100);

        return {
          label: band.label ?? '',
          color: band.color,
          bottom,
          height: Math.max(top - bottom, 0),
        };
      })
      .filter((band) => band.height > 0);
  });

  readonly markLines = computed(() => {
    const count = this.pointCount();
    const xs = this.xs();

    if (!count) {
      return [];
    }

    return this.marks()
      .filter((mark) => mark.index >= 0 && mark.index < count)
      .map((mark) => ({
        label: mark.label,
        color: mark.color,
        left: xs[mark.index],
      }));
  });

  readonly axisLabels = computed(() => {
    const bars = this.bars();

    if (!this.labels().length || !bars.length) {
      return [];
    }

    const shown = bars
      .filter((bar) => bar.showLabel && !!bar.label)
      .map((bar) => ({
        index: bar.index,
        label: bar.label,
        left: bar.x,
      }));

    const spaced = this.spaceOut(shown);

    return spaced.map((tick, position) => ({
      ...tick,
      anchor:
        position === 0 && spaced.length > 1
          ? 'start'
          : position === spaced.length - 1 && spaced.length > 1
            ? 'end'
            : 'middle',
    }));
  });

  readonly bars = computed(() => {
    const totals = this.totals();
    const labels = this.labels();
    const visible = this.visibleSeries();
    const lines = this.visibleLines();

    const step = Math.max(1, this.labelStep());
    const xs = this.xs();
    const timed = this.timed();

    return totals.map((value, index) => {
      const x = xs[index];
      const start = index ? (xs[index - 1] + x) / 2 : 0;
      const end = index < xs.length - 1 ? (x + xs[index + 1]) / 2 : 100;

      return {
        index,
        value,
        x,
        left: timed ? start : null,
        width: timed ? end - start : null,
        tipLeft:
          timed && end > start ? ((x - start) / (end - start)) * 100 : null,
        label: labels[index] ?? '',
        ratio: this.ratioFor(value),
        strong: this.highlightLast() && index === totals.length - 1,
        showLabel: index % step === 0 || index === totals.length - 1,
        segments: visible
          .map((entry) => ({
            label: entry.label,
            color: entry.color,
            value: entry.values[index] ?? 0,
            share: value > 0 ? (entry.values[index] ?? 0) / value : 0,
          }))
          .filter((segment) => segment.value > 0),
        rows: [...visible]
          .reverse()
          .map((entry) => ({
            label: entry.label,
            color: entry.color,
            value: entry.values[index] ?? 0,
          }))
          .filter((row) => row.value > 0),
        points: lines
          .filter((entry) => entry.values[index] != null)
          .map((entry) => ({
            label: entry.label,
            color: entry.color,
            value: entry.values[index]!,
            offset: this.ratioFor(entry.values[index]!) * 100,
          })),
      };
    });
  });

  readonly linePaths = computed(() => {
    const max = this.max();
    const count = this.pointCount();
    const xs = this.xs();

    if (max <= 0 || count === 0) {
      return [];
    }

    return this.visibleLines().flatMap((line) => {
      const runs: string[][] = [];
      let current: string[] = [];

      for (let index = 0; index < count; index++) {
        const value = line.values[index];

        if (value == null) {
          if (current.length) {
            runs.push(current);
            current = [];
          }

          continue;
        }

        const x = xs[index];
        const y = 100 - this.ratioFor(value) * 100;
        current.push(`${x.toFixed(3)},${y.toFixed(3)}`);
      }

      if (current.length) {
        runs.push(current);
      }

      return runs.map((run, position) => ({
        label: `${line.label}-${position}`,
        color: line.color,
        points: run.join(' '),
      }));
    });
  });

  readonly scaleLines = computed(() => {
    const max = this.max();
    const floor = this.floor();
    const count = Math.max(2, this.gridLines());

    return Array.from({ length: count }, (unused, index) => {
      const ratio = 1 - index / (count - 1);

      return { ratio, label: this.format(floor + (max - floor) * ratio) };
    });
  });

  readonly current = computed(() => {
    const bars = this.bars();

    if (!bars.length) {
      return null;
    }

    const index = this.active();

    if (index !== null) {
      return bars[index] ?? null;
    }

    return this.highlightLast() ? bars[bars.length - 1] : bars[0];
  });

  readonly toneColor = computed(() => {
    switch (this.tone()) {
      case 'success':
        return 'var(--success)';
      case 'warning':
        return 'var(--warning)';
      case 'danger':
        return 'var(--danger)';
      default:
        return 'var(--accent)';
    }
  });

  ratioFor(value: number): number {
    const max = this.max();
    const floor = this.floor();
    const span = max - floor;

    if (span <= 0) {
      return 0;
    }

    return Math.min(Math.max((value - floor) / span, 0), 1);
  }

  /** Nom accessible d'une colonne : son libellé puis ses valeurs. */
  columnLabel(bar: {
    index: number;
    label: string;
    value: number;
    rows: { label: string; value: number }[];
    points: { label: string; value: number }[];
  }): string {
    const unit = this.unit() ? ` ${this.unit()}` : '';
    const name = bar.label || `Point ${bar.index + 1}`;
    const parts = bar.points.length
      ? bar.points.map(
          (point) => `${point.label} ${this.format(point.value)}${unit}`,
        )
      : bar.rows.length > 1
        ? bar.rows.map((row) => `${row.label} ${this.format(row.value)}${unit}`)
        : [`${this.format(bar.value)}${unit}`];
    return `${name} : ${parts.join(', ')}`;
  }

  format(value: number): string {
    const decimals = this.decimals();
    const amount = decimals
      ? formatLocaleString(value, 'fr-FR', { maximumFractionDigits: decimals })
      : formatLocaleString(Math.round(value));

    return this.unit() ? `${amount} ${this.unit()}` : amount;
  }

  private spaceOut<T extends { left: number; label: string }>(ticks: T[]): T[] {
    const gap = MIN_LABEL_GAP;
    const width = this.plotWidth();

    if (ticks.length < 2 || (gap <= 0 && !width)) {
      return ticks;
    }

    const size = (tick: T): number =>
      width ? ((tick.label.length * LABEL_CHAR_PX) / width) * 100 : 0;
    const padding = width ? (LABEL_PADDING_PX / width) * 100 : 0;
    const fits = (previous: T, first: boolean, tick: T, last: boolean) =>
      tick.left - previous.left >=
      Math.max(
        gap,
        (first ? size(previous) : size(previous) / 2) +
          (last ? size(tick) : size(tick) / 2) +
          padding,
      );

    const last = ticks[ticks.length - 1];
    const kept: T[] = [ticks[0]];

    for (const tick of ticks.slice(1, -1)) {
      if (fits(kept[kept.length - 1], kept.length === 1, tick, false)) {
        kept.push(tick);
      }
    }

    while (
      kept.length > 1 &&
      !fits(kept[kept.length - 1], kept.length === 1, last, true)
    ) {
      kept.pop();
    }

    kept.push(last);

    return kept;
  }

  highlight(index: number): void {
    this.active.set(index);
  }

  clearHighlight(): void {
    this.active.set(null);
    this.activeSegment.set(null);
  }

  activeRow(bar: {
    rows: { label: string; color: string; value: number }[];
  }): { label: string; color: string; value: number } | null {
    const label = this.activeSegment();

    if (!label) {
      return null;
    }

    return bar.rows.find((row) => row.label === label) ?? null;
  }

  highlightSegment(label: string): void {
    this.activeSegment.set(label);
  }

  clearSegment(): void {
    this.activeSegment.set(null);
  }
}
