import type { Meta, StoryObj } from '@storybook/angular';

/** Polices, tailles et classes de texte des jetons (`styles/tokens.css`). */
const meta: Meta = {
  title: 'Fondations/Typographie',
  parameters: {
    docs: {
      description: {
        component:
          'Deux polices : **Instrument Sans** pour le texte courant et l’interface, **Bricolage Grotesque** pour les titres et les chiffres. Les tailles passent par quatre jetons ; les classes de texte de `primitives.css` les combinent avec la bonne graisse et la bonne couleur.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const SAMPLE = 'Gardez le cap sur vos objectifs';

/** Ligne de tableau : nom, détail, exemple. */
const line = (name: string, detail: string, example: string): string =>
  `<tr>
    <td style="padding:14px 16px 14px 0;vertical-align:top;white-space:nowrap"><code>${name}</code></td>
    <td class="ui-meta" style="padding:14px 16px 14px 0;vertical-align:top">${detail}</td>
    <td style="padding:14px 0;vertical-align:top">${example}</td>
  </tr>`;

const table = (headers: string[], lines: string[]): string =>
  `<div class="ui-card ui-card-flat" style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr>${headers
          .map(
            (header) =>
              `<th scope="col" class="ui-eyebrow" style="text-align:left;padding:0 16px 8px 0">${header}</th>`,
          )
          .join('')}</tr>
      </thead>
      <tbody>${lines.join('')}</tbody>
    </table>
  </div>`;

export const Polices: Story = {
  render: () => ({
    template: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px">
      <div class="ui-card ui-card-flat" style="display:flex;flex-direction:column;gap:12px">
        <span class="ui-eyebrow">--font-display · titres et chiffres</span>
        <span style="font-family:var(--font-display);font-size:40px;font-weight:600;line-height:1.1">Aa Bb 0123</span>
        <span style="font-family:var(--font-display);font-size:18px">Bricolage Grotesque</span>
        <span class="ui-meta">Graisses utilisées : 400, 600, 700</span>
      </div>
      <div class="ui-card ui-card-flat" style="display:flex;flex-direction:column;gap:12px">
        <span class="ui-eyebrow">--font-sans · texte et interface</span>
        <span style="font-family:var(--font-sans);font-size:40px;font-weight:500;line-height:1.1">Aa Bb 0123</span>
        <span style="font-family:var(--font-sans);font-size:18px">Instrument Sans</span>
        <span class="ui-meta">Graisses utilisées : 400, 500, 600</span>
      </div>
    </div>`,
  }),
};

export const Tailles: Story = {
  render: () => ({
    template: table(
      ['Jeton', 'Taille et usage', 'Exemple'],
      [
        line(
          '--font-size-page',
          '28 px · titre de page',
          `<span style="font-family:var(--font-display);font-size:var(--font-size-page);font-weight:600;letter-spacing:-0.02em">${SAMPLE}</span>`,
        ),
        line(
          '--font-size-section',
          '15 px · titre de section',
          `<span style="font-size:var(--font-size-section);font-weight:600">${SAMPLE}</span>`,
        ),
        line(
          '--font-size-body',
          '14 px · texte courant',
          '<span style="font-size:var(--font-size-body)">Trois tâches restent pour aujourd’hui.</span>',
        ),
        line(
          '--font-size-meta',
          '12 px · informations secondaires',
          '<span style="font-size:var(--font-size-meta);color:var(--text-muted)">Modifié il y a 5 minutes</span>',
        ),
      ],
    ),
  }),
};

export const ClassesDeTexte: Story = {
  name: 'Classes de texte',
  render: () => ({
    template: table(
      ['Classe', 'Usage', 'Exemple'],
      [
        line(
          '.ui-title',
          'Titre de page',
          `<h2 class="ui-title">${SAMPLE}</h2>`,
        ),
        line(
          '.ui-section-title',
          'Titre de section',
          '<h3 class="ui-section-title"><i class="bx bx-task" aria-hidden="true"></i>Tâches du jour</h3>',
        ),
        line(
          '.ui-eyebrow',
          'Surtitre',
          '<span class="ui-eyebrow">Organisation</span>',
        ),
        line(
          '.ui-meta',
          'Information secondaire',
          '<span class="ui-meta">Échéance demain · 3 sous-tâches</span>',
        ),
        line(
          '.ui-num',
          'Chiffres alignés (tableaux, compteurs)',
          '<span class="ui-num" style="font-size:20px">1 284,50 €</span>',
        ),
        line(
          '.ui-label',
          'Libellé de champ',
          '<span class="ui-label">Adresse e-mail</span>',
        ),
        line(
          '.ui-hint',
          'Aide sous un champ',
          '<span class="ui-hint"><i class="bx bx-info-circle" aria-hidden="true"></i>Six caractères au minimum</span>',
        ),
        line(
          '.ui-error',
          'Erreur sous un champ',
          '<span class="ui-error"><i class="bx bx-error-circle" aria-hidden="true"></i>Ce champ est obligatoire</span>',
        ),
        line(
          '.ui-link',
          'Lien dans un texte',
          '<a class="ui-link" href="#lien">Voir le détail</a>',
        ),
        line(
          '.ui-ellipsis',
          'Coupe une ligne trop longue',
          '<span class="ui-ellipsis" style="display:block;max-width:220px">Une phrase beaucoup trop longue pour tenir sur une ligne</span>',
        ),
      ],
    ),
  }),
};
