import type { Meta, StoryObj } from '@storybook/angular';
import { TraceLineComponent } from './trace-line.component';

const meta: Meta<TraceLineComponent> = {
  title: 'Données/Ligne de suivi',
  component: TraceLineComponent,
  parameters: {
    docs: {
      description: {
        component:
          'Chaque ligne est un élément de liste (`role="listitem"`) : placez-les dans un parent `role="list"` (ou `<ul>`).',
      },
    },
  },
  render: () => ({
    template: `<div role="list" style="display:flex;flex-direction:column;gap:6px">
      <ui-trace-line status="done" description="0,4 s">Lecture du calendrier</ui-trace-line>
      <ui-trace-line status="running">Création des tâches</ui-trace-line>
      <ui-trace-line status="pending">Envoi du récapitulatif</ui-trace-line>
      <ui-trace-line status="error" description="Réseau indisponible">Synchronisation</ui-trace-line>
      <ui-trace-line status="cancelled">Import annulé</ui-trace-line>
    </div>`,
  }),
};

export default meta;
export const Statuts: StoryObj<TraceLineComponent> = {};
