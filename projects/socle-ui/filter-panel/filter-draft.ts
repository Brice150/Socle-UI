import { computed, signal, WritableSignal } from '@angular/core';

export interface FilterDraftConfig<T> {
  /** Filtres appliqués à la page (lus dans des signaux pour rester réactifs). */
  read: () => T;
  /** Applique une sélection à la page (et la sauvegarde). */
  write: (value: T) => void;
  /** Sélection qui ne filtre rien. */
  defaults: () => T;
  /**
   * Filtres qui s'écartent des valeurs par défaut, avec les clés à remettre
   * par défaut pour retirer chacun : leur nombre s'affiche sur le bouton
   * « Filtres », et ils s'affichent en puces retirables à partir des tablettes.
   */
  describe: (value: T) => ActiveFilter<T>[];
  /**
   * Espace de la page (pages d'organisation) : il se choisit dans le volet
   * comme les autres filtres, mais reste dans l'adresse de la page.
   */
  space?: FilterSpace;
}

export interface FilterSpace {
  read: () => string | null;
  write: (space: string | null) => void;
  /** Icône de la puce de l'espace (classe Boxicons). */
  icon?: (space: string) => string;
}

export interface ActiveFilter<T = unknown> {
  label: string;
  icon?: string;
  /** Clés remises à leur valeur par défaut quand on retire ce filtre. */
  keys?: (keyof T)[];
  /** Puce de l'espace de la page, retirée en revenant à « Tous ». */
  space?: boolean;
}

/**
 * Brouillon d'un volet de filtres : on choisit à son aise dans le volet,
 * puis « Appliquer » reporte la sélection sur la page d'un coup.
 */
export class FilterDraft<T extends object> {
  readonly value: WritableSignal<T>;
  /** Filtres actifs sur la page. */
  readonly active = computed(() => this.config.describe(this.config.read()));
  /** Filtres actifs sur la page, espace compris, tels qu'affichés en puces. */
  readonly chips = computed<ActiveFilter<T>[]>(() => {
    const space = this.config.space?.read();

    return [
      ...(space
        ? [
            {
              label: space,
              icon: this.config.space?.icon?.(space),
              space: true,
            },
          ]
        : []),
      ...this.active(),
    ];
  });
  /** Espace choisi dans le volet, avant application. */
  readonly space = signal<string | null>(null);
  readonly appliedCount = computed(
    () => this.active().length + (this.config.space?.read() ? 1 : 0),
  );
  /** Filtres actifs dans le volet, avant application. */
  readonly draftCount = computed(
    () => this.config.describe(this.value()).length + (this.space() ? 1 : 0),
  );

  constructor(private readonly config: FilterDraftConfig<T>) {
    this.value = signal(config.defaults());
  }

  /** Repart des filtres de la page à l'ouverture du volet. */
  open(): void {
    this.value.set(this.config.read());
    this.space.set(this.config.space?.read() ?? null);
  }

  set<K extends keyof T>(key: K, value: T[K]): void {
    this.value.update((draft) => ({ ...draft, [key]: value }));
  }

  /** Coche ou décoche une valeur d'un filtre à choix multiples. */
  toggle<K extends keyof T>(key: K, item: string): void {
    const current = (this.value()[key] ?? []) as unknown as string[];
    const next = current.includes(item)
      ? current.filter((value) => value !== item)
      : [...current, item];
    this.set(key, next as unknown as T[K]);
  }

  has<K extends keyof T>(key: K, item: string): boolean {
    return ((this.value()[key] ?? []) as unknown as string[]).includes(item);
  }

  /** Vide le volet sans toucher à la page. */
  clear(): void {
    this.value.set(this.config.defaults());
    this.space.set(null);
  }

  apply(): void {
    this.config.space?.write(this.space());
    this.config.write(this.value());
  }

  /**
   * Reporte le brouillon sur la page s'il s'en écarte : le mini-menu d'une
   * puce applique ainsi chaque choix aussitôt.
   */
  commit(): void {
    const space = this.space();
    const value = this.value();

    if (
      (this.config.space && space !== (this.config.space.read() ?? null)) ||
      JSON.stringify(value) !== JSON.stringify(this.config.read())
    ) {
      this.apply();
    }
  }

  /** Retire un seul filtre de la page, sans ouvrir le volet. */
  remove(filter: ActiveFilter<T>): void {
    if (filter.space) {
      this.config.space?.write(null);
      return;
    }

    if (!filter.keys?.length) {
      return;
    }

    const defaults = this.config.defaults();
    const next = { ...this.config.read() };

    for (const key of filter.keys) {
      next[key] = defaults[key];
    }

    this.config.write(next);
  }

  /** Retire tous les filtres de la page. */
  reset(): void {
    const defaults = this.config.defaults();
    this.value.set(defaults);
    this.space.set(null);
    this.config.space?.write(null);
    this.config.write(defaults);
  }
}

/** Clés d'une sélection dont la valeur est du type V. */
export type Keys<T, V> = {
  [K in keyof T]: T[K] extends V ? K : never;
}[keyof T];

/** Raccourcis pour décrire les filtres actifs d'une sélection. */
export const ActiveFilters = {
  /** Choix multiples : « Haute, Urgente ». */
  many<T extends object>(
    value: T,
    key: Keys<T, string[]>,
    label: (item: string) => string,
    icon?: string,
  ): ActiveFilter<T>[] {
    const items = value[key] as unknown as string[];

    return items.length
      ? [
          {
            label: items.map(label).join(', '),
            icon,
            keys: [key],
          },
        ]
      : [];
  },

  /** Choix unique, actif dès qu'il s'écarte de sa valeur « tout ». */
  one<T extends object>(
    value: T,
    key: Keys<T, string>,
    label: (item: string) => string,
    icon?: string,
    neutral = '',
  ): ActiveFilter<T>[] {
    const item = value[key] as unknown as string;

    return item !== neutral
      ? [
          {
            label: label(item),
            icon,
            keys: [key],
          },
        ]
      : [];
  },

  /** Case à cocher : actif quand elle est cochée. */
  flag<T extends object>(
    value: T,
    key: Keys<T, boolean>,
    label: string,
    icon?: string,
  ): ActiveFilter<T>[] {
    return value[key] ? [{ label, icon, keys: [key] }] : [];
  },

  /** Plage de dates `from` / `to`. */
  range<T extends { from: string; to: string }>(
    value: T,
    label: (value: T) => string,
    icon = 'bx-calendar',
  ): ActiveFilter<T>[] {
    return value.from || value.to
      ? [
          {
            label: label(value),
            icon,
            keys: ['from', 'to'],
          },
        ]
      : [];
  },

  /**
   * Filtre calculé par la page (profils, seuils…) : `keys` sont remises par
   * défaut quand on le retire.
   */
  custom<T extends object>(
    active: boolean,
    label: () => string,
    icon?: string,
    keys: (keyof T)[] = [],
  ): ActiveFilter<T>[] {
    return active ? [{ label: label(), icon, keys }] : [];
  },
};
