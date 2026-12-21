import { A11yModule } from '@angular/cdk/a11y';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  LayerUtility,
  ScrollLockUtility,
  StringUtility,
} from '@brice150/socle-ui/utils';
import { SpinnerComponent } from '@brice150/socle-ui/spinner';
import { UiCommand } from './command';
import { CommandPaletteService } from './command-palette.service';

let nextPaletteId = 0;

/**
 * Bouton de recherche globale (« Ctrl K ») et sa fenêtre : on tape quelques
 * lettres pour aller à une page ou lancer une action, au clavier (flèches,
 * Entrée, Échap) ou à la souris. Le raccourci Ctrl K (⌘ K sur Mac) l'ouvre
 * de n'importe où.
 *
 * Les commandes viennent de `commands`, de celles ajoutées à la volée par
 * les pages (`CommandPaletteService.register`) et, pour une saisie donnée,
 * de `create` (« Créer la tâche “appeler la banque” »).
 *
 * Sans saisie, la liste montre `recent` puis les commandes, sauf celles
 * marquées `searchOnly`. Pendant la saisie, les commandes `pinned` passent
 * en tête.
 */
@Component({
  selector: 'ui-command-palette',
  imports: [A11yModule, SpinnerComponent],
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommandPaletteComponent {
  /** Commandes fixes de l'application (pages, actions fréquentes). */
  readonly commands = input<readonly UiCommand[]>([]);
  /** Commandes récentes, en tête de la liste de départ et absentes des
   * résultats de la saisie. */
  readonly recent = input<readonly UiCommand[]>([]);
  /** Commandes calculées d'après la saisie (créations), affichées après
   * les résultats. */
  readonly create = input<((query: string) => UiCommand[]) | null>(null);
  readonly placeholder = input('Rechercher une page ou une action…');
  /** Texte du bouton ; vide, le bouton ne montre que l'icône et le raccourci. */
  readonly triggerText = input('Rechercher');
  /** Écoute Ctrl K / ⌘ K sur toute la page. */
  readonly shortcut = input(true);
  readonly emptyText = input('Aucun résultat');
  /** Des commandes sont en cours de chargement : un indicateur suit les
   * résultats de la saisie. */
  readonly loading = input(false);
  /** Affiche le bouton d'ouverture ; sans lui, la palette s'ouvre par le
   * raccourci ou par `CommandPaletteService.open()` depuis un autre bouton. */
  readonly showTrigger = input(true);
  /** Nombre maximal de résultats affichés pendant la saisie. */
  readonly limit = input(40);
  /** Commande choisie (après navigation et action éventuelles). */
  readonly selected = output<UiCommand>();

  readonly palette = inject(CommandPaletteService);
  private readonly router = inject(Router, { optional: true });
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly searchInput =
    viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly trigger =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private previousFocus: HTMLElement | null = null;

  private readonly id = nextPaletteId++;
  readonly titleId = `ui-command-palette-title-${this.id}`;
  readonly listId = `ui-command-palette-list-${this.id}`;

  readonly query = signal('');
  readonly activeIndex = signal(0);
  readonly layer = signal(LayerUtility.next());

  /** « ⌘ K » sur Mac, « Ctrl K » ailleurs. */
  readonly shortcutLabel = (() => {
    const platform = this.isBrowser
      ? (this.document.defaultView?.navigator.platform ?? '')
      : '';
    return /mac|iphone|ipad/i.test(platform) ? '⌘ K' : 'Ctrl K';
  })();

  private readonly all = computed(() => [
    ...this.commands(),
    ...this.palette.registered(),
  ]);

  /** Résultats affichés : tout sans saisie, sinon ceux qui contiennent
   * chaque mot tapé, puis les créations. */
  readonly results = computed<UiCommand[]>(() => {
    const words = StringUtility.normalize(this.query())
      .split(/\s+/)
      .filter(Boolean);

    if (!words.length) {
      return [
        ...this.recent(),
        ...this.all().filter((command) => !command.searchOnly),
      ];
    }

    const matches = this.all()
      .filter((command) => {
        const haystack = StringUtility.normalize(
          `${command.label} ${command.group ?? ''} ${command.keywords ?? ''}`,
        );
        return words.every((word) => haystack.includes(word));
      })
      .slice(0, this.limit());

    const found = [...matches, ...(this.create()?.(this.query().trim()) ?? [])];

    return [
      ...found.filter((command) => command.pinned),
      ...found.filter((command) => !command.pinned),
    ];
  });

  readonly activeId = computed(() =>
    this.results().length ? this.optionId(this.activeIndex()) : null,
  );

  constructor() {
    const destroyRef = inject(DestroyRef);

    if (this.isBrowser) {
      const onKeydown = (event: KeyboardEvent): void => {
        if (
          this.shortcut() &&
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === 'k'
        ) {
          event.preventDefault();
          this.palette.toggle();
        }
      };
      this.document.addEventListener('keydown', onKeydown);
      destroyRef.onDestroy(() =>
        this.document.removeEventListener('keydown', onKeydown),
      );
    }

    let locked = false;
    effect(() => {
      const open = this.palette.isOpen();

      if (!this.isBrowser || open === locked) {
        return;
      }

      locked = open;
      untracked(() => (open ? this.onOpen() : this.onClose()));
    });

    destroyRef.onDestroy(() => {
      if (locked) {
        ScrollLockUtility.unlock(this.document);
        this.palette.close();
      }
    });
  }

  open(): void {
    this.palette.open();
  }

  close(): void {
    this.palette.close();
  }

  onQueryChange(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (count) {
          const delta = event.key === 'ArrowDown' ? 1 : -1;
          this.setActive((this.activeIndex() + delta + count) % count);
        }
        break;
      case 'Enter': {
        const command = this.results()[this.activeIndex()];
        if (command) {
          event.preventDefault();
          this.select(command);
        }
        break;
      }
    }
  }

  setActive(index: number): void {
    this.activeIndex.set(index);
    this.document
      .getElementById(this.optionId(index))
      ?.scrollIntoView?.({ block: 'nearest' });
  }

  select(command: UiCommand): void {
    // Le focus part avec la page ouverte : on ne le rend pas au bouton.
    if (command.route) {
      this.previousFocus = null;
    }
    this.close();

    if (command.route && this.router) {
      const route = command.route;
      if (typeof route === 'string') {
        this.router.navigateByUrl(route);
      } else {
        this.router.navigate([...route], { queryParams: command.queryParams });
      }
    }

    command.action?.();
    this.selected.emit(command);
  }

  optionId(index: number): string {
    return `${this.listId}-${index}`;
  }

  /** En-tête placé avant une commande quand son groupe change. */
  groupBefore(index: number): string | null {
    const results = this.results();
    const group = results[index]?.group ?? null;

    return group && (index === 0 || results[index - 1].group !== group)
      ? group
      : null;
  }

  private onOpen(): void {
    this.query.set(this.palette.initialQuery());
    this.activeIndex.set(0);
    this.layer.set(LayerUtility.next());
    ScrollLockUtility.lock(this.document);
    this.previousFocus =
      (this.document.activeElement as HTMLElement | null) ??
      this.trigger()?.nativeElement ??
      null;
    setTimeout(() => this.searchInput()?.nativeElement.focus());
  }

  private onClose(): void {
    ScrollLockUtility.unlock(this.document);
    this.previousFocus?.focus();
    this.previousFocus = null;
  }
}
