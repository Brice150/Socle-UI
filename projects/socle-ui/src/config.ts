import { InjectionToken } from '@angular/core';
import { Observable, of } from 'rxjs';

/**
 * Points de branchement de la bibliothèque : chaque application fournit ses
 * propres implémentations (voir `provideUi…` côté application). La
 * bibliothèque n'importe jamais de code applicatif.
 */

/**
 * Assistant conversationnel facultatif. Fourni, il permet aux états vides et
 * aux menus de proposer « Laisser <nom> commencer » ; absent, ces actions
 * sont masquées.
 */
export interface UiAssistant {
  /** Nom affiché de l'assistant (« Bob »). */
  name(): string;
  /** Confie une demande à l'assistant. */
  ask(prompt: string): void;
}

export const UI_ASSISTANT = new InjectionToken<UiAssistant>('UI_ASSISTANT');

/**
 * Demande de confirmation avant une action destructrice. `action` complète
 * « Voulez-vous … ? », `detail` précise la conséquence. Par défaut, la boîte
 * native du navigateur ; les applications branchent leur propre modale.
 */
export type UiConfirm = (action: string, detail: string) => Observable<boolean>;

export const UI_CONFIRM = new InjectionToken<UiConfirm>('UI_CONFIRM', {
  providedIn: 'root',
  factory: () => (action, detail) =>
    of(
      typeof window === 'undefined' ||
        window.confirm(`Voulez-vous ${action} ?\n\n${detail}`),
    ),
});

/**
 * Nom d'un pays à partir de son code numérique ISO 3166 (« 250 » → « France »),
 * utilisé par la carte du monde quand aucun titre n'est fourni. Par défaut,
 * aucun nom.
 */
export type UiCountryName = (numericCode: string) => string | null;

export const UI_COUNTRY_NAME = new InjectionToken<UiCountryName>(
  'UI_COUNTRY_NAME',
  { providedIn: 'root', factory: () => () => null },
);

/** Adresse du fichier des formes de pays de la carte du monde. */
export const UI_WORLD_MAP_URL = new InjectionToken<string>('UI_WORLD_MAP_URL', {
  providedIn: 'root',
  factory: () => '/assets/data/world-map.json',
});
