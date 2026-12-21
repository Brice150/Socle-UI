import { Component, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import type { UiCommand } from './command';
import { CommandPaletteComponent } from './command-palette.component';
import { CommandPaletteService } from './command-palette.service';

const commands: UiCommand[] = [
  {
    id: 'tasks',
    label: 'Tâches',
    icon: 'bx-task',
    group: 'Pages',
    route: '/taches',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: 'bx-note',
    group: 'Pages',
    route: '/notes',
  },
  {
    id: 'budget',
    label: 'Budget',
    icon: 'bx-wallet',
    group: 'Pages',
    route: '/budget',
    keywords: 'argent depenses finance',
  },
  {
    id: 'sessions',
    label: 'Séances de sport',
    icon: 'bx-dumbbell',
    group: 'Pages',
    route: '/sport',
  },
  {
    id: 'theme',
    label: 'Changer de thème',
    icon: 'bx-moon',
    group: 'Actions',
    keywords: 'sombre clair couleur',
    action: () => undefined,
  },
  {
    id: 'shortcuts',
    label: 'Raccourcis clavier',
    icon: 'bx-command',
    group: 'Actions',
    detail: '?',
    action: () => undefined,
  },
];

/** Création proposée d'après la saisie. */
const create = (query: string): UiCommand[] =>
  query
    ? [
        {
          id: 'create-task',
          label: `Créer la tâche « ${query} »`,
          icon: 'bx-plus-circle',
          group: 'Créer',
          action: () => undefined,
        },
      ]
    : [];

/** En-tête de page de démonstration, le bouton en haut à droite. */
@Component({
  selector: 'ui-command-palette-demo',
  imports: [CommandPaletteComponent],
  template: `
    <header
      style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border:1px solid var(--border);border-radius:var(--radius-card);background:var(--surface)"
    >
      <strong>Mon application</strong>
      <ui-command-palette
        [commands]="commands"
        [create]="create"
        (selected)="last.set($event.label)"
      />
    </header>
    <div
      style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:16px"
    >
      <button type="button" class="ui-btn" (click)="toggleExtra()">
        <i
          class="bx {{ extra ? 'bx-minus' : 'bx-plus' }}"
          aria-hidden="true"
        ></i>
        <span>{{ extra ? 'Retirer' : 'Ajouter' }} « Nouvelle dépense »</span>
      </button>
      <span class="ui-meta">Dernier choix : {{ last() || 'aucun' }}</span>
    </div>
  `,
})
class CommandPaletteDemoComponent {
  readonly commands = commands;
  readonly create = create;
  readonly last = signal('');
  private readonly palette = inject(CommandPaletteService);
  extra: (() => void) | null = null;

  /** Une page ajoute ses commandes à la volée, puis les retire. */
  toggleExtra(): void {
    if (this.extra) {
      this.extra();
      this.extra = null;
      return;
    }

    this.extra = this.palette.register([
      {
        id: 'expense',
        label: 'Nouvelle dépense',
        icon: 'bx-receipt',
        group: 'Budget',
        action: () => undefined,
      },
    ]);
  }
}

const meta: Meta<CommandPaletteComponent> = {
  title: 'Navigation/Palette de commandes',
  component: CommandPaletteComponent,
  decorators: [moduleMetadata({ imports: [CommandPaletteDemoComponent] })],
  args: {
    commands,
    placeholder: 'Rechercher une page ou une action…',
    triggerText: 'Rechercher',
    shortcut: true,
    emptyText: 'Aucun résultat',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Bouton à placer en haut de la page. Un clic ou **Ctrl K** (⌘ K sur Mac) ouvre la recherche : flèches pour choisir, Entrée pour ouvrir, Échap pour fermer. Les pages ajoutent leurs propres commandes à la volée avec `CommandPaletteService.register()`, et `create` propose des créations d’après la saisie.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<CommandPaletteComponent>;

export const Simple: Story = {};

export const DansUneEntete: Story = {
  name: 'Dans un en-tête, commandes à la volée',
  render: () => ({ template: '<ui-command-palette-demo />' }),
};

export const IconeSeule: Story = {
  name: 'Icône seule',
  args: { triggerText: '' },
};

/** Contenus cherchés seulement pendant la saisie (« budget », « courses »). */
const contents: UiCommand[] = [
  { label: 'Courses du samedi', icon: 'bx-cart', detail: 'Liste' },
  { label: 'Budget vacances', icon: 'bx-note', detail: 'Note' },
  { label: 'Préparer les courses', icon: 'bx-task', detail: 'Tâche' },
].map((content, index) => ({
  ...content,
  id: `content-${index}`,
  group: 'Résultats',
  searchOnly: true,
}));

export const RecentsEtContenus: Story = {
  name: 'Récents et contenus',
  args: {
    commands: [...commands, ...contents],
    recent: [
      {
        id: 'recent-budget',
        label: 'Budget vacances',
        icon: 'bx-history',
        group: 'Récents',
        detail: 'Note',
      },
    ],
    create: (query: string) =>
      query
        ? [
            {
              id: 'create-task',
              label: `Créer la tâche « ${query} »`,
              icon: 'bx-plus-circle',
              group: 'Créer',
              pinned: /^tache /i.test(query),
              action: () => undefined,
            },
          ]
        : [],
  },
  parameters: {
    docs: {
      description: {
        story:
          "`recent` passe en tête de la liste de départ. Les commandes `searchOnly` n’apparaissent qu’à la saisie : tapez « courses ». Une commande `pinned` passe en tête : tapez « tache appeler ». `CommandPaletteService.open('tache ')` ouvre la palette avec ce texte déjà saisi ; `showTrigger` à `false` la laisse s’ouvrir depuis un autre bouton.",
      },
    },
  },
};
