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
  /**
   * Comme `space`, mais plusieurs espaces à la fois, combinés en « OU »
   * (« Pro » ou « Projets ») : la puce affiche « Pro +1 », la liste complète
   * au survol, et sa croix les retire tous. Aucun espace veut dire « tous ».
   */
  spaces?: FilterSpaces;
}

export interface FilterSpace {
  read: () => string | null;
  write: (space: string | null) => void;
  /** Icône de la puce de l'espace (classe Boxicons). */
  icon?: (space: string) => string;
}

/** Plusieurs espaces à la fois (voir `FilterDraftConfig.spaces`). */
export interface FilterSpaces {
  read: () => string[];
  write: (spaces: string[]) => void;
  /** Icône de la puce, d'après le premier espace (classe Boxicons). */
  icon?: (space: string) => string;
}

export interface ActiveFilter<T = unknown> {
  /** Libellé complet, lu par les lecteurs d'écran (« Pro, Projets »). */
  label: string;
  /**
   * Valeurs d'un filtre à choix multiples : à partir de deux, la puce
   * affiche la première suivie de « +N », et toutes au survol.
   */
  items?: string[];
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
    const spaces = this.appliedSpaces();

    return [
      ...(spaces.length
        ? [
            {
              label: spaces.join(', '),
              items: spaces,
              icon: (this.config.spaces ?? this.config.space)?.icon?.(
                spaces[0],
              ),
              space: true,
            },
          ]
        : []),
      ...this.active(),
    ];
  });
  /** Espace choisi dans le volet, avant application (un seul espace). */
  readonly space = signal<string | null>(null);
  /** Espaces choisis dans le volet, avant application (`spaces`). */
  readonly spaces = signal<string[]>([]);
  /** Espaces choisis dans le volet, quel que soit le mode. */
  readonly selectedSpaces = computed(() => {
    if (this.config.spaces) {
      return this.spaces();
    }
    const space = this.space();
    return space ? [space] : [];
  });
  readonly appliedCount = computed(
    () => this.active().length + (this.appliedSpaces().length ? 1 : 0),
  );
  /** Filtres actifs dans le volet, avant application. */
  readonly draftCount = computed(
    () =>
      this.config.describe(this.value()).length +
      (this.selectedSpaces().length ? 1 : 0),
  );

  constructor(private readonly config: FilterDraftConfig<T>) {
    this.value = signal(config.defaults());
  }

  /** Repart des filtres de la page à l'ouverture du volet. */
  open(): void {
    this.value.set(this.config.read());
    this.setSpaces(this.appliedSpaces());
  }

  /** Coche ou décoche un espace (`spaces`) ; avec `space`, le choisit ou
   * revient à « tous ». */
  toggleSpace(space: string): void {
    const current = this.selectedSpaces();
    this.setSpaces(
      current.includes(space)
        ? current.filter((item) => item !== space)
        : this.config.spaces
          ? [...current, space]
          : [space],
    );
  }

  hasSpace(space: string): boolean {
    return this.selectedSpaces().includes(space);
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
    this.setSpaces([]);
  }

  apply(): void {
    this.writeSpaces(this.selectedSpaces());
    this.config.write(this.value());
  }

  /**
   * Reporte le brouillon sur la page s'il s'en écarte : le mini-menu d'une
   * puce applique ainsi chaque choix aussitôt.
   */
  commit(): void {
    const value = this.value();

    if (
      ((this.config.space || this.config.spaces) &&
        JSON.stringify(this.selectedSpaces()) !==
          JSON.stringify(this.appliedSpaces())) ||
      JSON.stringify(value) !== JSON.stringify(this.config.read())
    ) {
      this.apply();
    }
  }

  /** Retire un seul filtre de la page, sans ouvrir le volet. */
  remove(filter: ActiveFilter<T>): void {
    if (filter.space) {
      this.writeSpaces([]);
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
    this.setSpaces([]);
    this.writeSpaces([]);
    this.config.write(defaults);
  }

  /** Espaces appliqués à la page, quel que soit le mode. */
  private appliedSpaces(): string[] {
    if (this.config.spaces) return this.config.spaces.read();
    const one = this.config.space?.read();
    return one ? [one] : [];
  }

  private setSpaces(spaces: string[]): void {
    if (this.config.spaces) {
      this.spaces.set(spaces);
    } else {
      this.space.set(spaces[0] ?? null);
    }
  }

  private writeSpaces(spaces: string[]): void {
    if (this.config.spaces) {
      this.config.spaces.write(spaces);
    } else {
      this.config.space?.write(spaces[0] ?? null);
    }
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

    const labels = items.map(label);

    return items.length
      ? [
          {
            label: labels.join(', '),
            items: labels,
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
