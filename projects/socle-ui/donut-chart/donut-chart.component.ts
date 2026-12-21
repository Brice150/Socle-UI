import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';

const HOVER_GROWTH = 6;

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

@Component({
  selector: 'ui-donut-chart',
  imports: [DecimalPipe],
  templateUrl: './donut-chart.component.html',
  styleUrl: './donut-chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DonutChartComponent {
  readonly segments = input.required<DonutSegment[]>();
  readonly hiddenLabels = input<string[]>([]);
  readonly size = input(168);
  readonly thickness = input(22);
  /** Unité lue après chaque valeur dans la description du graphique. */
  readonly unit = input('€');
  /** Données en cours de chargement : l'anneau pulse, sans parts. */
  readonly loading = input(false);
  /** Texte affiché au centre quand aucune part n'est positive. */
  readonly emptyText = input('Aucune donnée');

  /** Alternative textuelle du graphique (RGAA 1.3) : chaque part et sa valeur. */
  readonly summary = computed(() =>
    this.slices()
      .map(
        (slice) =>
          `${slice.label} : ${Math.round(slice.value).toLocaleString('fr-FR')} ${this.unit()}`,
      )
      .join(', '),
  );

  readonly radius = computed(
    () => (this.size() - this.thickness() - HOVER_GROWTH) / 2,
  );
  readonly center = computed(() => this.size() / 2);
  readonly circumference = computed(() => 2 * Math.PI * this.radius());

  readonly visibleSegments = computed(() =>
    this.segments().filter(
      (segment) => !this.hiddenLabels().includes(segment.label),
    ),
  );

  readonly total = computed(() =>
    this.visibleSegments().reduce(
      (sum, segment) => sum + Math.max(segment.value, 0),
      0,
    ),
  );

  readonly active = signal(-1);

  readonly slices = computed(() => {
    const total = this.total();
    const circumference = this.circumference();
    let offset = 0;

    return this.visibleSegments()
      .filter((segment) => segment.value > 0)
      .map((segment) => {
        const ratio = total > 0 ? segment.value / total : 0;
        const length = ratio * circumference;
        const slice = {
          index: this.segments().indexOf(segment),
          label: segment.label,
          value: segment.value,
          color: segment.color,
          ratio,
          percent: Math.round(ratio * 100),
          dasharray: `${length} ${circumference - length}`,
          dashoffset: -offset,
        };

        offset += length;

        return slice;
      });
  });

  readonly activeSlice = computed(() =>
    this.slices().find((slice) => slice.index === this.active()),
  );

  highlight(index: number): void {
    this.active.set(index);
  }

  clearHighlight(): void {
    this.active.set(-1);
  }
}
