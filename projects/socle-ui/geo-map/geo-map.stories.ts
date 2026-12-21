import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { UI_WORLD_MAP_URL } from '@brice150/socle-ui';
import { GeoMapComponent } from './geo-map.component';

const meta: Meta<GeoMapComponent> = {
  title: 'Graphiques/Carte du monde',
  component: GeoMapComponent,
  args: {
    label: 'Pays visités',
    tones: {
      '250': 'lived',
      '724': 'visited',
      '380': 'visited',
      '124': 'wishlist',
    },
    titles: {
      '250': 'France',
      '724': 'Espagne',
      '380': 'Italie',
      '124': 'Canada',
    },
    points: [
      {
        id: 'paris',
        latitude: 48.85,
        longitude: 2.35,
        tone: 'lived',
        title: 'Paris',
      },
      {
        id: 'rome',
        latitude: 41.9,
        longitude: 12.5,
        tone: 'visited',
        title: 'Rome',
      },
    ],
    region: '',
    interactive: true,
  },
  argTypes: {
    region: {
      control: 'select',
      options: ['', 'Europe', 'Asie', 'Afrique', 'Amérique', 'Océanie'],
    },
  },
};

export default meta;
type Story = StoryObj<GeoMapComponent>;

export const Monde: Story = {};
export const Europe: Story = { args: { region: 'Europe' } };

export const Indisponible: Story = {
  name: 'Carte indisponible (erreur de chargement)',
  decorators: [
    applicationConfig({
      providers: [
        { provide: UI_WORLD_MAP_URL, useValue: 'assets/data/introuvable.json' },
      ],
    }),
  ],
};
