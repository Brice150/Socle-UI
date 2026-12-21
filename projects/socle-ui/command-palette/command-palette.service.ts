import { computed, Injectable, signal } from '@angular/core';
import { UiCommand } from './command';

/**
 * État partagé de la palette de commandes : ouverture, et commandes
 * ajoutées à la volée par les pages (« Nouvelle dépense » sur la page
 * Budget, par exemple), en plus de celles données au composant.
 */
@Injectable({ providedIn: 'root' })
export class CommandPaletteService {
  readonly isOpen = signal(false);
  /** Texte placé dans le champ à la dernière ouverture. */
  readonly initialQuery = signal('');

  private readonly sets = signal<readonly (readonly UiCommand[])[]>([]);

  /** Commandes ajoutées à la volée, dans leur ordre d'ajout. */
  readonly registered = computed(() => this.sets().flat());

  /** Ouvre la palette, avec éventuellement un début de saisie
   * (« tâche  » pour proposer directement une création). */
  open(query = ''): void {
    this.initialQuery.set(query);
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Ajoute des commandes ; la fonction rendue les retire (à appeler quand
   * la page qui les a ajoutées se ferme, par exemple dans
   * `DestroyRef.onDestroy`).
   */
  register(commands: readonly UiCommand[]): () => void {
    this.sets.update((sets) => [...sets, commands]);

    return () =>
      this.sets.update((sets) => sets.filter((set) => set !== commands));
  }
}
