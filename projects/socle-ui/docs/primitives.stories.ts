import type { Meta, StoryObj } from '@storybook/angular';

/** Classes CSS de `styles/primitives.css`, utilisables sans composant. */
const meta: Meta = {
  title: 'Fondations/Classes CSS',
  parameters: {
    docs: {
      description: {
        component:
          'Classes globales de `primitives.css` : les composants les utilisent, et les pages peuvent les poser directement sur du HTML. Une page par famille ; le nom de la classe figure sous chaque exemple.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Exemple suivi du nom de sa classe, en petit. */
const sample = (html: string, name: string): string =>
  `<div style="display:flex;flex-direction:column;align-items:flex-start;gap:6px">
    ${html}
    <code class="ui-meta">${name}</code>
  </div>`;

const row = (items: string[]): string =>
  `<div style="display:flex;gap:20px;flex-wrap:wrap;align-items:flex-end">${items.join('')}</div>`;

export const Boutons: Story = {
  render: () => ({
    template: `<div style="display:flex;flex-direction:column;gap:24px">
      ${row([
        sample(
          '<button class="ui-btn" type="button">Annuler</button>',
          '.ui-btn',
        ),
        sample(
          '<button class="ui-btn ui-btn-primary" type="button">Enregistrer</button>',
          '.ui-btn-primary',
        ),
        sample(
          '<button class="ui-btn ui-btn-danger" type="button">Supprimer</button>',
          '.ui-btn-danger',
        ),
        sample(
          '<button class="ui-btn ui-btn-ghost" type="button">Plus tard</button>',
          '.ui-btn-ghost',
        ),
        sample(
          '<button class="ui-btn ui-btn-ghost-danger" type="button">Retirer</button>',
          '.ui-btn-ghost-danger',
        ),
      ])}
      ${row([
        sample(
          '<button class="ui-btn ui-btn-sm" type="button">Petit</button>',
          '.ui-btn-sm',
        ),
        sample(
          '<button class="ui-btn ui-btn-lg" type="button">Grand</button>',
          '.ui-btn-lg',
        ),
        sample(
          '<button class="ui-btn ui-btn-icon" type="button" aria-label="Paramètres"><i class="bx bx-cog" aria-hidden="true"></i></button>',
          '.ui-btn-icon',
        ),
        sample(
          '<button class="ui-btn ui-btn-primary" type="button"><i class="bx bx-plus" aria-hidden="true"></i><span>Ajouter</span></button>',
          'icône + texte',
        ),
        sample(
          '<button class="ui-btn" type="button" disabled>Indisponible</button>',
          '[disabled]',
        ),
      ])}
    </div>`,
  }),
};

export const CartesEtTuiles: Story = {
  name: 'Cartes et tuiles',
  render: () => ({
    template: `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px">
      ${sample('<div class="ui-card" style="width:100%;box-sizing:border-box">Carte standard</div>', '.ui-card')}
      ${sample('<div class="ui-card ui-card-compact" style="width:100%;box-sizing:border-box">Carte resserrée</div>', '.ui-card-compact')}
      ${sample('<div class="ui-card ui-card-flat" style="width:100%;box-sizing:border-box">Carte sans relief</div>', '.ui-card-flat')}
      ${sample('<div class="ui-card ui-card-hover" style="width:100%;box-sizing:border-box">Survolez-moi</div>', '.ui-card-hover')}
      ${sample(
        `<a class="ui-card ui-card-link" href="#carte" style="width:100%;box-sizing:border-box">
          <div class="ui-card-head"><strong>Carte cliquable</strong><i class="bx bx-right-arrow-alt" aria-hidden="true"></i></div>
          <span class="ui-meta">Toute la carte est un lien</span>
        </a>`,
        '.ui-card-link',
      )}
      ${sample('<div class="ui-panel" style="width:100%;box-sizing:border-box;padding:16px">Panneau</div>', '.ui-panel')}
      ${sample(
        `<button type="button" class="ui-tile" style="width:100%;box-sizing:border-box">
          <span class="ui-icon-badge"><i class="bx bx-dumbbell" aria-hidden="true"></i></span>
          <span>Tuile</span>
        </button>`,
        '.ui-tile',
      )}
    </div>`,
  }),
};

export const Badges: Story = {
  render: () => ({
    template: row([
      sample('<span class="ui-badge">Nouveau</span>', '.ui-badge'),
      sample(
        '<span class="ui-badge ui-badge-success">Terminé</span>',
        '.ui-badge-success',
      ),
      sample(
        '<span class="ui-badge ui-badge-warning">En retard</span>',
        '.ui-badge-warning',
      ),
      sample(
        '<span class="ui-badge ui-badge-danger">Bloqué</span>',
        '.ui-badge-danger',
      ),
      sample(
        '<span class="ui-badge ui-badge-muted">Archivé</span>',
        '.ui-badge-muted',
      ),
      sample(
        '<span class="ui-icon-badge"><i class="bx bx-wallet" aria-hidden="true"></i></span>',
        '.ui-icon-badge',
      ),
      sample('<span class="ui-dot"></span>', '.ui-dot'),
    ]),
  }),
};

export const Puces: Story = {
  render: () => ({
    template: row([
      sample('<span class="ui-chip">Sport</span>', '.ui-chip'),
      sample(
        '<span class="ui-chip is-active">Active</span>',
        '.ui-chip.is-active',
      ),
      sample(
        '<span class="ui-chip">Tâches <span class="ui-chip-count">4</span></span>',
        '.ui-chip-count',
      ),
      sample(
        '<span class="ui-chip"><span class="ui-dot" style="background-color:#f97316"></span>Haute</span>',
        '.ui-chip + .ui-dot',
      ),
    ]),
  }),
};

export const BanniereEtLiens: Story = {
  name: 'Bannière et liens',
  render: () => ({
    template: `<div style="display:flex;flex-direction:column;gap:20px;max-width:520px">
      ${sample(
        '<span class="ui-banner"><i class="bx bx-error" aria-hidden="true"></i>Connexion instable : vos changements sont gardés.</span>',
        '.ui-banner',
      )}
      ${sample(
        '<p style="margin:0">Lisez les <a class="ui-link" href="#lien">conditions d’utilisation</a>.</p>',
        '.ui-link',
      )}
    </div>`,
  }),
};

export const Progression: Story = {
  render: () => ({
    template: `<div style="display:flex;flex-direction:column;gap:20px;max-width:360px">
      ${sample(
        '<div class="ui-progress" style="width:100%" role="progressbar" aria-label="Progression" aria-valuenow="60"><div class="ui-progress-bar" style="width:60%"></div></div>',
        '.ui-progress + .ui-progress-bar',
      )}
      ${row([
        sample(
          '<span class="ui-spinner ui-spinner-sm" aria-hidden="true"></span>',
          '.ui-spinner-sm',
        ),
        sample(
          '<span class="ui-spinner" aria-hidden="true"></span>',
          '.ui-spinner',
        ),
        sample(
          '<span class="ui-spinner ui-spinner-lg" aria-hidden="true"></span>',
          '.ui-spinner-lg',
        ),
      ])}
    </div>`,
  }),
};
