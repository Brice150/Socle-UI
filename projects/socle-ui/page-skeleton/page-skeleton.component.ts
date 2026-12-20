import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { SkeletonCardComponent } from '@brice150/socle-ui/skeleton-card';
import { SkeletonComponent } from '@brice150/socle-ui/skeleton';

/**
 * Silhouette d'une page entière pendant son premier chargement.
 * - overview : tableau de bord, grille de cartes variées
 * - analytics : indicateurs, graphes et tableau (patrimoine, budget, mesures…)
 * - grid : indicateurs, filtres et grille de cartes (sessions, catégories…)
 * - media : comme grid, avec des vignettes illustrées (recettes)
 * - list : indicateurs et une liste (courses, éléments d'une catégorie…)
 * - detail : fiche d'un élément (recette, session, ville, ticket…)
 * - calendar : agenda ou journal autour d'un calendrier
 * - form : réglages et simulateurs
 */
export type PageSkeletonLayout =
  | 'overview'
  | 'analytics'
  | 'grid'
  | 'media'
  | 'list'
  | 'detail'
  | 'calendar'
  | 'form';

const DEFAULT_STATS: Record<PageSkeletonLayout, number> = {
  overview: 0,
  analytics: 4,
  grid: 3,
  media: 3,
  list: 3,
  detail: 4,
  calendar: 0,
  form: 0,
};

@Component({
  selector: 'ui-page-skeleton',
  imports: [SkeletonCardComponent, SkeletonComponent],
  templateUrl: './page-skeleton.component.html',
  styleUrl: './page-skeleton.component.css',
  host: {
    role: 'status',
    'aria-busy': 'true',
    'aria-label': 'Chargement',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageSkeletonComponent {
  readonly layout = input<PageSkeletonLayout>('grid');
  /** Nombre de cartes indicateurs ; par défaut selon la mise en page. */
  readonly stats = input<number | null>(null);
  /** Nombre de cartes de la grille (grid, media, overview). */
  readonly cards = input(6);
  /** Affiche le titre de page ; à couper pour une vue intégrée à une page. */
  readonly header = input(true);
  /** Affiche la rangée de filtres sous l'en-tête. */
  readonly filters = input(true);

  readonly showFilters = computed(
    () =>
      this.filters() &&
      ['grid', 'media', 'list', 'analytics'].includes(this.layout()),
  );

  readonly statCount = computed(() =>
    Array.from(
      { length: this.stats() ?? DEFAULT_STATS[this.layout()] },
      (_, index) => index,
    ),
  );

  readonly cardCount = computed(() =>
    Array.from({ length: this.cards() }, (_, index) => index),
  );
}
