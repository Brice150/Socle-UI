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
export const Simple: StoryObj<FilterPanelComponent> = {};
