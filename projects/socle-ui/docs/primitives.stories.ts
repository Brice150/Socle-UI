import type { Meta, StoryObj } from '@storybook/angular';

/** Classes CSS de `styles/primitives.css`, utilisables sans composant. */
const meta: Meta = {
  title: 'Fondations/Classes CSS',
  parameters: {
    docs: {
      description: {
        component:
          'Classes globales de `primitives.css` : les composants les utilisent, et les pages peuvent les poser directement sur du HTML natif.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Boutons: Story = {
  render: () => ({
    template: `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button class="ui-btn" type="button">.ui-btn</button>
      <button class="ui-btn ui-btn-primary" type="button">-primary</button>
      <button class="ui-btn ui-btn-danger" type="button">-danger</button>
      <button class="ui-btn ui-btn-ghost" type="button">-ghost</button>
      <button class="ui-btn ui-btn-sm" type="button">-sm</button>
      <button class="ui-btn ui-btn-lg" type="button">-lg</button>
      <button class="ui-btn ui-btn-icon" type="button" aria-label="Paramètres"><i class="bx bx-cog" aria-hidden="true"></i></button>
    </div>`,
  }),
};

export const CartesEtTuiles: Story = {
  name: 'Cartes et tuiles',
  render: () => ({
    template: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
      <div class="ui-card" style="padding:16px">.ui-card</div>
      <div class="ui-panel" style="padding:16px">.ui-panel</div>
      <div class="ui-tile" style="padding:16px">.ui-tile</div>
    </div>`,
  }),
};

export const Badges: Story = {
  render: () => ({
    template: `<div style="display:flex;gap:8px;flex-wrap:wrap">
      <span class="ui-badge">.ui-badge</span>
      <span class="ui-badge ui-badge-success">-success</span>
      <span class="ui-badge ui-badge-warning">-warning</span>
      <span class="ui-badge ui-badge-danger">-danger</span>
      <span class="ui-badge ui-badge-muted">-muted</span>
      <span class="ui-chip">.ui-chip <span class="ui-chip-count">4</span></span>
    </div>`,
  }),
};

export const Controles: Story = {
  name: 'Contrôles natifs',
  render: () => ({
    template: `<div style="display:flex;flex-direction:column;gap:14px;max-width:360px">
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" class="ui-check" checked /> .ui-check</label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" class="ui-switch" checked /> .ui-switch</label>
      <input class="ui-control" placeholder=".ui-control" aria-label="Exemple de champ" />
      <div class="ui-progress"><div class="ui-progress-bar" style="width:60%"></div></div>
      <span class="ui-banner">.ui-banner : message d'avertissement</span>
      <p style="margin:0">Texte avec un <a class="ui-link" href="#lien">.ui-link</a> souligné.</p>
    </div>`,
  }),
};

export const Tableau: Story = {
  name: 'Tableau natif',
  render: () => ({
    template: `<div class="ui-table-wrap"><table class="ui-table">
      <caption>Séances de la semaine</caption>
      <thead><tr><th scope="col">Jour</th><th scope="col">Activité</th><th scope="col" class="is-numeric">Durée</th></tr></thead>
      <tbody>
        <tr><th scope="row">Lundi</th><td>Course</td><td class="is-numeric">45 min</td></tr>
        <tr><th scope="row">Mercredi</th><td>Natation</td><td class="is-numeric">30 min</td></tr>
      </tbody>
    </table></div>`,
  }),
};
