import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { DateRangeComponent } from './date-range.component';
import { ActiveFilters, FilterDraft } from './filter-draft';
import { FilterOptionsComponent } from './filter-options.component';
import { FilterPanelComponent } from './filter-panel.component';
import { FilterSectionComponent } from './filter-section.component';
import { FilterToggleComponent } from './filter-toggle.component';

interface Filters {
  priorities: string[];
  from: string;
  to: string;
  late: boolean;
}

const priorities = [
  { value: 'high', label: 'Haute', color: '#f97316' },
  { value: 'medium', label: 'Moyenne', color: '#3b82f6' },
  { value: 'low', label: 'Faible', color: '#22c55e' },
];

function draft(): FilterDraft<Filters> {
  const applied = signal<Filters>({
    priorities: ['high'],
    from: '',
    to: '',
    late: false,
  });
  return new FilterDraft<Filters>({
    read: () => applied(),
    write: (value) => applied.set(value),
    defaults: () => ({ priorities: [], from: '', to: '', late: false }),
    describe: (value) => [
      ...ActiveFilters.many(
        value,
        'priorities',
        (item) => priorities.find((chip) => chip.value === item)?.label ?? item,
        'bx-flag',
      ),
      ...ActiveFilters.range(value, DateRangeComponent.label),
      ...(value.late ? [{ label: 'En retard', keys: ['late' as const] }] : []),
    ],
  });
}

const meta: Meta<FilterPanelComponent> = {
  title: 'Filtres/Volet de filtres',
  component: FilterPanelComponent,
  subcomponents: {
    FilterSectionComponent,
    FilterOptionsComponent,
    FilterToggleComponent,
    DateRangeComponent,
  },
  render: () => ({
    props: { draft: draft(), priorities },
    moduleMetadata: {
      imports: [
        FilterSectionComponent,
        FilterOptionsComponent,
        FilterToggleComponent,
        DateRangeComponent,
      ],
    },
    template: `<ui-filter-panel page="Tâches" [draft]="draft" noun="tâches">
      <ui-filter-section label="Priorité" [keys]="['priorities']">
        <ui-filter-options [chips]="priorities" [values]="draft.value().priorities"
          (valuesChange)="draft.set('priorities', $event)" />
      </ui-filter-section>
      <ui-filter-section label="Prévue entre" [keys]="['from', 'to']">
        <ui-date-range label="Prévue entre" [from]="draft.value().from" [to]="draft.value().to"
          (fromChange)="draft.set('from', $event)" (toChange)="draft.set('to', $event)" />
      </ui-filter-section>
      <ui-filter-section label="État" [keys]="['late']">
        <ui-filter-toggle label="En retard seulement" [checked]="draft.value().late"
          (checkedChange)="draft.set('late', $event)" />
      </ui-filter-section>
    </ui-filter-panel>`,
  }),
  parameters: {
    docs: {
      description: {
        component:
          'Bouton « Filtres » avec compteur, volet de brouillon puis « Appliquer », et puces des filtres actifs retirables. `FilterDraft` porte l’état.',
      },
      story: { height: '520px' },
    },
  },
};

export default meta;
type Story = StoryObj<FilterPanelComponent>;

export const Simple: Story = {};

const spaces = [
  { value: 'Perso', label: 'Perso', icon: 'bxs-home' },
  { value: 'Pro', label: 'Pro', icon: 'bxs-briefcase' },
  { value: 'Projets', label: 'Projets', icon: 'bxs-rocket' },
];

function multiSpaceDraft(): FilterDraft<Filters> {
  const applied = signal<Filters>({
    priorities: ['high', 'medium'],
    from: '',
    to: '',
    late: false,
  });
  const chosen = signal<string[]>(['Pro', 'Projets']);
  return new FilterDraft<Filters>({
    read: () => applied(),
    write: (value) => applied.set(value),
    defaults: () => ({ priorities: [], from: '', to: '', late: false }),
    describe: (value) =>
      ActiveFilters.many(
        value,
        'priorities',
        (item) => priorities.find((chip) => chip.value === item)?.label ?? item,
        'bx-flag',
      ),
    spaces: {
      read: () => chosen(),
      write: (value) => chosen.set(value),
      icon: (space) =>
        spaces.find((chip) => chip.value === space)?.icon ?? 'bx-folder',
    },
  });
}

export const PlusieursValeurs: Story = {
  name: 'Plusieurs valeurs en « OU » (spaces)',
  render: () => ({
    props: { draft: multiSpaceDraft(), priorities, spaces },
    moduleMetadata: {
      imports: [FilterSectionComponent, FilterOptionsComponent],
    },
    template: `<ui-filter-panel page="Tâches" [draft]="draft" noun="tâches">
      <ui-filter-section label="Espace" [space]="true">
        <ui-filter-options [chips]="spaces" [values]="draft.spaces()"
          (valuesChange)="draft.spaces.set($event)" />
      </ui-filter-section>
      <ui-filter-section label="Priorité" [keys]="['priorities']">
        <ui-filter-options [chips]="priorities" [values]="draft.value().priorities"
          (valuesChange)="draft.set('priorities', $event)" />
      </ui-filter-section>
    </ui-filter-panel>`,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'Plusieurs valeurs d’une même catégorie se combinent en « OU » : la puce affiche « Pro +1 » et la liste complète au survol. Un clic sur la puce rouvre ses choix, sa croix retire toute la catégorie. Avec `spaces` (au lieu de `space`), l’espace de la page accepte lui aussi plusieurs valeurs.',
      },
    },
  },
};
