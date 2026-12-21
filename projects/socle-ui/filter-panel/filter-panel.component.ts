import { A11yModule } from '@angular/cdk/a11y';
import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import { DomPortal, PortalModule } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  input,
  signal,
  untracked,
} from '@angular/core';
import { FilterResetComponent } from '@brice150/socle-ui/filter-reset';
import { SidePanelComponent } from '@brice150/socle-ui/side-panel';
import { TooltipDirective } from '@brice150/socle-ui/tooltip';
import { ActiveFilter, FilterDraft } from './filter-draft';
import {
  FILTER_SECTIONS,
  FilterSectionComponent,
  FilterSectionRegistry,
} from './filter-section.component';

/** Puce en cours de modification dans son mini-menu. */
interface ChipEdit {
  key: string;
  label: string;
  origin: { x: number; y: number; width: number; height: number };
  portal: DomPortal<HTMLElement>;
}

/**
 * Bouton « Filtres » d'une page et son volet : les filtres se choisissent
 * dans le volet puis s'appliquent d'un coup. Le bouton montre combien de
 * filtres sont actifs ; à partir des tablettes, chaque filtre actif s'affiche
 * aussi en puce : un clic dessus ouvre un mini-menu avec la seule section du
 * volet qui le règle (appliquée aussitôt), sa croix le retire.
 * « Réinitialiser » les retire tous sans ouvrir le volet.
 */
@Component({
  selector: 'ui-filter-panel',
  imports: [
    A11yModule,
    FilterResetComponent,
    OverlayModule,
    PortalModule,
    SidePanelComponent,
    TooltipDirective,
  ],
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.css',
  providers: [
    {
      provide: FILTER_SECTIONS,
      useExisting: forwardRef(() => FilterPanelComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterPanelComponent implements FilterSectionRegistry {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly draft = input.required<FilterDraft<any>>();
  /** Nom de la page, rappelé en tête du volet. */
  readonly page = input('Filtres');
  /** Nombre de résultats avec les filtres du volet, si la page sait le dire. */
  readonly preview = input<number | null>(null);
  /** Nom des résultats au pluriel (« tâches »), pour le bouton Appliquer. */
  readonly noun = input('résultats');

  readonly open = signal(false);
  /** Mini-menu ouvert depuis une puce. */
  readonly editing = signal<ChipEdit | null>(null);

  readonly positions: ConnectedPosition[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetY: 6,
    },
    {
      originX: 'end',
      originY: 'bottom',
      overlayX: 'end',
      overlayY: 'top',
      offsetY: 6,
    },
    {
      originX: 'start',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'bottom',
      offsetY: -6,
    },
  ];

  readonly applyLabel = computed(() => {
    const preview = this.preview();

    if (preview === null) {
      return 'Appliquer';
    }

    return preview
      ? `Voir ${preview} ${preview > 1 ? this.noun() : this.singular()}`
      : 'Aucun résultat';
  });

  private readonly singular = computed(() => {
    const noun = this.noun();
    return noun.endsWith('s') ? noun.slice(0, -1) : noun;
  });

  private readonly sections = new Set<FilterSectionComponent>();

  constructor() {
    // Dans le mini-menu, chaque choix s'applique tout de suite.
    effect(() => {
      const draft = this.draft();
      draft.value();
      draft.space();
      draft.spaces();

      if (untracked(this.editing)) {
        untracked(() => draft.commit());
      }
    });
  }

  register(section: FilterSectionComponent): void {
    this.sections.add(section);
  }

  unregister(section: FilterSectionComponent): void {
    this.sections.delete(section);
  }

  show(): void {
    this.closeEdit();
    this.draft().open();
    this.open.set(true);
  }

  apply(): void {
    this.draft().apply();
    this.open.set(false);
  }

  /** Clé stable d'une puce, que son libellé change ou non. */
  chipKey(filter: ActiveFilter): string {
    return filter.space
      ? '@space'
      : (filter.keys ?? []).join(',') || filter.label;
  }

  /** Première valeur d'une puce, suivie de « +N » quand il y en a plus. */
  chipText(filter: ActiveFilter): { text: string; more: number } {
    const items = filter.items ?? [];

    return items.length > 1
      ? { text: items[0], more: items.length - 1 }
      : { text: filter.label, more: 0 };
  }

  isEditing(filter: ActiveFilter): boolean {
    return this.editing()?.key === this.chipKey(filter);
  }

  /** Ouvre le mini-menu d'une puce, ou le volet si aucune section ne la règle. */
  edit(filter: ActiveFilter, chip: HTMLElement): void {
    const key = this.chipKey(filter);

    if (this.editing()?.key === key) {
      this.closeEdit();
      return;
    }

    const section = this.sectionFor(filter);

    if (!section) {
      this.show();
      return;
    }

    this.closeEdit();
    this.draft().open();

    const rect = chip.getBoundingClientRect();
    this.editing.set({
      key,
      label: section.label(),
      origin: {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      },
      portal: new DomPortal(section.element),
    });
  }

  closeEdit(): void {
    const editing = this.editing();

    if (!editing) {
      return;
    }

    this.editing.set(null);

    if (editing.portal.isAttached) {
      editing.portal.detach();
    }
  }

  /** Depuis le mini-menu, ouvre tout le volet. */
  more(): void {
    this.show();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.closeEdit();
    }
  }

  private sectionFor(filter: ActiveFilter): FilterSectionComponent | null {
    for (const section of this.sections) {
      if (filter.space) {
        if (section.space()) {
          return section;
        }
        continue;
      }

      const keys = section.keys();
      if (filter.keys?.some((key) => keys.includes(String(key)))) {
        return section;
      }
    }

    return null;
  }
}
