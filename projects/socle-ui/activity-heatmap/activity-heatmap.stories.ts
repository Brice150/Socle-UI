import type { Meta, StoryObj } from '@storybook/angular';
import { ActivityUtility } from '@brice150/socle-ui/utils';
import { ActivityHeatmapComponent } from './activity-heatmap.component';

function keys(count: number, seed: number): string[] {
  const result: string[] = [];
  let value = seed;
  for (let index = 0; index < count; index++) {
    value = (value * 9301 + 49297) % 233280;
    const day = new Date(2026, 0, 1 + Math.floor((value / 233280) * 350));
    result.push(
      `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
    );
  }
  return result;
}

const activity = ActivityUtility.year(
  [
    { key: 'tasks', label: 'Tâches', icon: 'bx-task', keys: keys(260, 7) },
    { key: 'sport', label: 'Séances', icon: 'bx-run', keys: keys(90, 13) },
  ],
  2026,
  new Date(2026, 11, 20),
);

const meta: Meta<ActivityHeatmapComponent> = {
  title: 'Graphiques/Carte d’activité',
  component: ActivityHeatmapComponent,
  args: { activity },
};

export default meta;
type Story = StoryObj<ActivityHeatmapComponent>;

export const Annee: Story = { name: 'Année' };
export const Vide: Story = {
  args: { activity: ActivityUtility.year([], 2026, new Date(2026, 11, 20)) },
};
