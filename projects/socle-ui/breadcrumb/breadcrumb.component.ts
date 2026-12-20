import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StringUtility } from '@brice150/socle-ui/utils';

export interface UiBreadcrumbItem {
  label: string;
  url: string;
}

/**
 * Fil d'Ariane : une liste ordonnée de liens, la page en cours en dernier
 * (`aria-current="page"`, sans lien). Rien ne s'affiche tant qu'il n'y a
 * qu'un niveau, la page en cours seule n'apprenant rien. Les libellés trop
 * longs sont raccourcis, le texte entier restant dans l'infobulle.
 */
@Component({
  selector: 'ui-breadcrumb',
  imports: [RouterLink],
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent {
  readonly items = input<UiBreadcrumbItem[]>([]);
  /** Nom de la navigation pour les lecteurs d'écran. */
  readonly label = input("Fil d'Ariane");
  /** Longueur maximale d'un niveau parent. */
  readonly maxLength = input(40);
  /** Longueur maximale de la page en cours. */
  readonly currentMaxLength = input(60);

  truncate(label: string, max: number): string {
    return StringUtility.truncate(label, max);
  }
}
