import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  viewChildren,
} from '@angular/core';

let nextTabsId = 0;

/**
 * Onglets de contenu (motif ARIA « tabs ») : une liste d'onglets et un
 * panneau visible à la fois. Flèches gauche/droite, Début et Fin déplacent
 * le focus et activent l'onglet ; Tab entre ensuite dans le panneau.
 *
 * ```html
 * <ui-tabs label="Profil" [(selected)]="tab">
 *   <ui-tab label="Infos">…</ui-tab>
 *   <ui-tab label="Sécurité" icon="bx-lock">…</ui-tab>
 * </ui-tabs>
 * ```
 *
 * Pour une navigation entre pages, utilisez `ui-tab-bar` (liens).
 */
@Component({
  selector: 'ui-tabs',
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsComponent {
  /** Nom de la liste d'onglets pour les lecteurs d'écran. */
  readonly label = input.required<string>();
  readonly selected = model(0);
  /** Onglets étirés sur toute la largeur. */
  readonly stretch = input(false);

  readonly tabs = contentChildren(forwardRef(() => TabComponent));
  readonly baseId = `ui-tabs-${nextTabsId++}`;

  private readonly buttons =
    viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  /** Onglet affiché : la sélection, ramenée sur un onglet actif. */
  readonly current = computed(() => {
    const tabs = this.tabs();
    const index = this.selected();
    if (tabs[index] && !tabs[index].disabled()) {
      return index;
    }
    return tabs.findIndex((tab) => !tab.disabled());
  });

  tabId(index: number): string {
    return `${this.baseId}-tab-${index}`;
  }

  panelId(index: number): string {
    return `${this.baseId}-panel-${index}`;
  }

  select(index: number): void {
    if (!this.tabs()[index]?.disabled()) {
      this.selected.set(index);
    }
  }

  handleKeydown(event: KeyboardEvent): void {
    const enabled = this.tabs()
      .map((tab, index) => (tab.disabled() ? -1 : index))
      .filter((index) => index >= 0);
    const position = enabled.indexOf(this.current());
    let target: number | undefined;
    switch (event.key) {
      case 'ArrowRight':
        target = enabled[(position + 1) % enabled.length];
        break;
      case 'ArrowLeft':
        target = enabled[(position - 1 + enabled.length) % enabled.length];
        break;
      case 'Home':
        target = enabled[0];
        break;
      case 'End':
        target = enabled[enabled.length - 1];
        break;
    }
    if (target === undefined) {
      return;
    }
    event.preventDefault();
    this.select(target);
    this.buttons()[target]?.nativeElement.focus();
  }
}

/** Un panneau de `ui-tabs` ; son contenu n'est rendu que s'il est actif. */
@Component({
  selector: 'ui-tab',
  template: `@if (active()) {
    <ng-content />
  }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tabpanel',
    class: 'ui-tab-panel',
    tabindex: '0',
    '[id]': 'tabs.panelId(index())',
    '[attr.aria-labelledby]': 'tabs.tabId(index())',
    '[hidden]': '!active()',
  },
})
export class TabComponent {
  readonly label = input.required<string>();
  readonly icon = input<string>();
  /** Pastille de compteur après le libellé. */
  readonly count = input<number>();
  readonly disabled = input(false);

  protected readonly tabs = inject(TabsComponent);
  readonly index = computed(() => this.tabs.tabs().indexOf(this));
  readonly active = computed(() => this.tabs.current() === this.index());
}
