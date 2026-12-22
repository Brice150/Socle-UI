import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  input,
  model,
  output,
  TemplateRef,
} from '@angular/core';

export type UiSortDirection = 'asc' | 'desc';

export interface UiTableSort {
  key: string;
  direction: UiSortDirection;
}

export interface UiTableColumn<T = Record<string, unknown>> {
  /** Clé lue dans la ligne quand aucun gabarit de cellule n'est fourni. */
  key: keyof T & string;
  label: string;
  /** Chiffres alignés à droite, en chiffres tabulaires. */
  numeric?: boolean;
  /** La colonne se trie d'un clic sur son en-tête. */
  sortable?: boolean;
  /** Comparaison propre à la colonne ; par défaut, nombres puis texte. */
  compare?: (a: T, b: T) => number;
  /** Largeur de la colonne (« 8rem », « 20% »). */
  width?: string;
}

export interface UiTableCellContext<T> {
  $implicit: T;
  column: UiTableColumn<T>;
  value: unknown;
}

/**
 * Gabarit de cellule : `<ng-template uiTableCell let-row let-column="column">`.
 * Sans lui, la cellule affiche `row[column.key]`.
 */
@Directive({ selector: 'ng-template[uiTableCell]' })
export class TableCellDirective {}

const collator = new Intl.Collator('fr', {
  numeric: true,
  sensitivity: 'base',
});

/** Comparaison par défaut : nombres, dates, puis texte à la française. */
export function compareValues(a: unknown, b: unknown): number {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1;
  if (b == null || b === '') return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return collator.compare(String(a), String(b));
}

/**
 * Tableau de données accessible : un vrai `<table>` avec légende, en-têtes
 * de colonnes (`scope="col"`) et première cellule de chaque ligne en en-tête
 * de ligne (`scope="row"`), comme l'attend le RGAA (critères 5.4 à 5.7).
 *
 * - Tri : colonnes `sortable`, bouton dans l'en-tête, `aria-sort` sur la
 *   colonne triée ; `[(sort)]` pour le lire ou l'imposer. Les valeurs vides
 *   restent en fin de liste.
 * - Sélection : `selectable` ajoute une case par ligne et une case « tout
 *   sélectionner » ; `[(selection)]` contient les clés (`trackKey`).
 * - `totals` ajoute une ligne de total en pied de tableau.
 * - `rowClick` rend les lignes cliquables (et activables au clavier).
 * - `stickyHeader` fige l'en-tête pendant le défilement, `dense` resserre.
 */
@Component({
  selector: 'ui-data-table',
  imports: [NgTemplateOutlet],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataTableComponent<T extends object> {
  readonly columns = input.required<UiTableColumn<T>[]>();
  readonly rows = input.required<T[]>();
  /** Légende du tableau, lue par les lecteurs d'écran. */
  readonly caption = input.required<string>();
  /** Affiche la légende à l'écran (sinon, réservée aux lecteurs d'écran). */
  readonly showCaption = input(false);
  /** Texte affiché quand il n'y a aucune ligne. */
  readonly emptyText = input('Aucune donnée');
  /** Données en cours de chargement : en-têtes et lignes squelettes. */
  readonly loading = input(false);
  /** Nombre de lignes squelettes pendant le chargement. */
  readonly loadingRows = input(3);
  /** Clé d'identité d'une ligne : suivi des mises à jour et sélection. */
  readonly trackKey = input<keyof T | null>(null);
  /** Ligne de total : valeurs par clé de colonne. La première colonne sert
   * d'en-tête à la ligne (« Total » si elle n'a pas de valeur). */
  readonly totals = input<Partial<Record<keyof T & string, unknown>> | null>(
    null,
  );
  readonly sort = model<UiTableSort | null>(null);
  readonly selectable = input(false);
  readonly selection = model<unknown[]>([]);
  readonly stickyHeader = input(false);
  readonly dense = input(false);
  /** Lignes cliquables : émet la ligne choisie. */
  readonly clickable = input(false);
  readonly rowClick = output<T>();

  readonly cell = contentChild(TableCellDirective, { read: TemplateRef });

  readonly skeletonRows = computed(() =>
    Array.from({ length: this.loadingRows() }, (_, index) => index),
  );

  readonly sortedRows = computed(() => {
    const sort = this.sort();
    const rows = this.rows();
    const column = sort
      ? this.columns().find((item) => item.key === sort.key)
      : undefined;

    if (!sort || !column) return rows;

    const compare =
      column.compare ??
      ((a: T, b: T) =>
        compareValues(this.value(a, column), this.value(b, column)));
    const factor = sort.direction === 'asc' ? 1 : -1;

    return [...rows].sort((a, b) => {
      // Les valeurs vides restent en fin, dans les deux sens.
      const emptyA = this.isEmpty(this.value(a, column));
      const emptyB = this.isEmpty(this.value(b, column));
      if (emptyA !== emptyB) return emptyA ? 1 : -1;
      return compare(a, b) * factor;
    });
  });

  readonly allSelected = computed(
    () =>
      this.rows().length > 0 &&
      this.rows().every((row) => this.selection().includes(this.key(row))),
  );

  readonly someSelected = computed(
    () => !this.allSelected() && this.selection().length > 0,
  );

  value(row: T, column: UiTableColumn<T>): unknown {
    return row[column.key as keyof T];
  }

  key(row: T): unknown {
    const key = this.trackKey();
    return key ? row[key] : row;
  }

  track(index: number, row: T): unknown {
    return this.trackKey() ? this.key(row) : index;
  }

  ariaSort(column: UiTableColumn<T>): string | null {
    if (!column.sortable) return null;
    const sort = this.sort();
    if (sort?.key !== column.key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  /** Premier clic : croissant ; deuxième : décroissant ; troisième : aucun. */
  toggleSort(column: UiTableColumn<T>): void {
    const sort = this.sort();

    if (sort?.key !== column.key) {
      this.sort.set({ key: column.key, direction: 'asc' });
    } else if (sort.direction === 'asc') {
      this.sort.set({ key: column.key, direction: 'desc' });
    } else {
      this.sort.set(null);
    }
  }

  isSelected(row: T): boolean {
    return this.selection().includes(this.key(row));
  }

  toggleRow(row: T): void {
    const key = this.key(row);
    this.selection.update((selection) =>
      selection.includes(key)
        ? selection.filter((item) => item !== key)
        : [...selection, key],
    );
  }

  toggleAll(): void {
    this.selection.set(
      this.allSelected() ? [] : this.rows().map((row) => this.key(row)),
    );
  }

  activate(row: T, event: Event): void {
    if (!this.clickable()) return;
    // Un clic sur un lien, un bouton ou une case de la ligne garde son rôle.
    const target = event.target as HTMLElement;
    if (target.closest('a, button, input, label')) return;
    this.rowClick.emit(row);
  }

  private isEmpty(value: unknown): boolean {
    return value == null || value === '';
  }
}
