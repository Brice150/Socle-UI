import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { Params, RouterLink, RouterLinkActive } from '@angular/router';

export interface NavRailChild {
  label: string;
  link?: string;
  queryParams?: Params;
}

export interface NavRailItem {
  label: string;
  icon: string;
  link?: string;
  queryParams?: Params;
  /** Compteur ou texte court (« 1/4 ») ; rien pour 0 ou une chaîne vide. */
  badge?: number | string;
  /** Pastille rouge par défaut ; `neutral` pour un avancement. */
  badgeTone?: 'danger' | 'neutral';
  children?: NavRailChild[];
}

@Component({
  selector: 'ui-nav-rail',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-rail.component.html',
  styleUrl: './nav-rail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavRailComponent {
  readonly items = input.required<NavRailItem[]>();
  readonly active = input<string>('');
  readonly activeChild = input<string>('');
  /** Sur téléphone, une ligne qui défile au lieu d'une colonne. */
  readonly horizontalOnMobile = input(false);
  /** Clic sur une entrée, avec ou sans lien. */
  readonly itemClick = output<NavRailItem>();
  /** Clic sur une sous-entrée. */
  readonly childClick = output<NavRailChild>();

  isActive(item: NavRailItem): boolean {
    return item.label === this.active();
  }
}
