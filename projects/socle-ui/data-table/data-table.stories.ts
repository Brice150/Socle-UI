import type { Meta, StoryObj } from '@storybook/angular';
import {
  DataTableComponent,
  TableCellDirective,
  type UiTableColumn,
} from './data-table.component';

interface Expense {
  id: number;
  label: string;
  category: string;
  date: string;
  amount: number;
}

const rows: Expense[] = [
  {
    id: 1,
    label: 'Loyer',
    category: 'Logement',
    date: '2026-12-01',
    amount: 920,
  },
  {
    id: 2,
    label: 'Courses',
    category: 'Alimentation',
    date: '2026-12-03',
    amount: 86.4,
  },
  {
    id: 3,
    label: 'Abonnement salle',
    category: 'Sport',
    date: '2026-12-05',
    amount: 29.9,
  },
  {
    id: 4,
    label: 'Électricité',
    category: 'Logement',
    date: '2026-12-08',
    amount: 64,
  },
  {
    id: 5,
    label: 'Cinéma',
    category: 'Loisirs',
    date: '2026-12-12',
    amount: 22,
  },
  {
    id: 6,
    label: 'Pharmacie',
    category: 'Santé',
    date: '2026-12-14',
    amount: 18.5,
  },
];

const columns: UiTableColumn<Expense>[] = [
  { key: 'label', label: 'Libellé', sortable: true },
  { key: 'category', label: 'Catégorie', sortable: true },
  { key: 'date', label: 'Date', sortable: true, width: '9rem' },
  { key: 'amount', label: 'Montant', numeric: true, sortable: true },
];

type Args = DataTableComponent<Expense>;

const meta: Meta<Args> = {
  title: 'Données/Tableau',
  component: DataTableComponent,
  args: {
    columns,
    rows,
    caption: 'Dépenses de décembre',
    showCaption: true,
    trackKey: 'id',
    selectable: false,
    clickable: false,
    stickyHeader: false,
    dense: false,
    sort: { key: 'date', direction: 'desc' },
    selection: [],
    emptyText: 'Aucune dépense',
  },
};

export default meta;
type Story = StoryObj<Args>;

export const Triable: Story = { name: 'Triable' };
export const Selection: Story = {
  name: 'Sélection de lignes',
  args: { selectable: true, selection: [2, 4] },
};
export const Compact: Story = {
  name: 'Compact, en-tête collant',
  args: { dense: true, stickyHeader: true, clickable: true },
};
export const CelluleSurMesure: Story = {
  name: 'Cellule sur mesure',
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [TableCellDirective] },
    template: `<ui-data-table [columns]="columns" [rows]="rows" [caption]="caption" trackKey="id">
      <ng-template uiTableCell let-row let-column="column" let-value="value">
        @if (column.key === 'amount') {
          <strong>{{ row.amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }) }}</strong>
        } @else if (column.key === 'category') {
          <span class="ui-badge">{{ row.category }}</span>
        } @else {
          {{ value }}
        }
      </ng-template>
    </ui-data-table>`,
  }),
};
export const Vide: Story = { args: { rows: [] } };

export const Chargement: Story = {
  args: { loading: true, rows: [] },
};

export const Rechargement: Story = {
  name: 'Rechargement (lignes masquées)',
  args: { loading: true, loadingRows: 5 },
};
