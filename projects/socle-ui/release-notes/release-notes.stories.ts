import type { Meta, StoryObj } from '@storybook/angular';
import { ReleaseNotesComponent } from './release-notes.component';

const meta: Meta<ReleaseNotesComponent> = {
  title: 'Affichage/Notes de version',
  component: ReleaseNotesComponent,
  args: {
    current: '1.1.0',
    releases: [
      {
        version: '1.1.0',
        date: '2026-12-20',
        summary: 'Nouveautés et notification de mise à jour.',
        changes: [
          { type: 'feature', text: 'Page « Nouveautés ».' },
          { type: 'improvement', text: 'Thème sombre plus contrasté.' },
          { type: 'fix', text: 'Le calendrier affiche bien les jours fériés.' },
        ],
      },
      {
        version: '1.0.0',
        date: '2026-11-02',
        changes: [{ type: 'feature', text: 'Première version publique.' }],
      },
    ],
  },
};

export default meta;
type Story = StoryObj<ReleaseNotesComponent>;
export const Simple: Story = {};

export const Vide: Story = {
  args: { releases: [] },
};
