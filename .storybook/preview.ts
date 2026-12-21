import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideLocationMocks } from '@angular/common/testing';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import {
  applicationConfig,
  componentWrapperDecorator,
  type Preview,
} from '@storybook/angular';
import { setCompodocJson } from '@storybook/addon-docs/angular';
import { of } from 'rxjs';
import { UI_ASSISTANT, UI_CONFIRM, UI_WORLD_MAP_URL } from '@brice150/socle-ui';
import { applyThemeMode, type ThemeMode } from '@brice150/socle-ui/utils';
import docJson from './documentation.json';

setCompodocJson(docJson);
registerLocaleData(localeFr);

const preview: Preview = {
  decorators: [
    applicationConfig({
      providers: [
        { provide: LOCALE_ID, useValue: 'fr-FR' },
        provideHttpClient(),
        provideRouter([], withDisabledInitialNavigation()),
        // Un clic sur un lien de story (fil d'Ariane, rail…) navigue en
        // mémoire, sans changer l'URL de l'iframe : sinon les stories
        // suivantes ne se chargent plus (« Loading chunk … failed »).
        provideLocationMocks(),
        // Branchements de démonstration : chaque application fournit les siens.
        {
          provide: UI_ASSISTANT,
          useValue: { name: () => 'Bob', ask: () => undefined },
        },
        { provide: UI_CONFIRM, useValue: () => of(true) },
        // Adresse relative : Storybook est publié sous un sous-dossier
        // (GitHub Pages), où « /assets » ne pointerait pas au bon endroit.
        { provide: UI_WORLD_MAP_URL, useValue: 'assets/data/world-map.json' },
      ],
    }),
    (story, context) => {
      applyThemeMode(document, context.globals['theme'] as ThemeMode);
      return story();
    },
    componentWrapperDecorator(
      (story) => `<div class="sb-ui-stage">${story}</div>`,
    ),
  ],
  globalTypes: {
    theme: {
      description: 'Thème clair ou sombre',
      toolbar: {
        title: 'Thème',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Clair', icon: 'sun' },
          { value: 'dark', title: 'Sombre', icon: 'moon' },
          { value: 'system', title: 'Système', icon: 'browser' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    docs: { toc: true },
    a11y: { test: 'error' },
    options: {
      storySort: {
        order: [
          'Introduction',
          'Fondations',
          'Saisie',
          'Actions',
          'Navigation',
          'Volets et fenêtres',
          'Filtres',
          'Données',
          'Graphiques',
          'Retours',
          'Affichage',
          'Directives',
        ],
      },
    },
  },
  tags: ['autodocs'],
};

export default preview;
