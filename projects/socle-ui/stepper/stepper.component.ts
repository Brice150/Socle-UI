import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

export interface StepperStep {
  label: string;
  hint?: string;
}

/**
 * Étapes d'un parcours (inscription, commande) : liste ordonnée, étape en
 * cours marquée `aria-current="step"`, étapes passées annoncées
 * « terminée ». Avec `navigable`, les étapes déjà franchies deviennent des
 * boutons pour revenir en arrière.
 */
@Component({
  selector: 'ui-stepper',
  imports: [NgTemplateOutlet],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperComponent {
  readonly steps = input.required<StepperStep[]>();
  /** Index de l'étape en cours (0 pour la première). */
  readonly current = input(0);
  readonly label = input('Étapes');
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly navigable = input(false);
  readonly stepSelected = output<number>();

  state(index: number): 'done' | 'current' | 'todo' {
    const current = this.current();
    return index < current ? 'done' : index === current ? 'current' : 'todo';
  }
}
