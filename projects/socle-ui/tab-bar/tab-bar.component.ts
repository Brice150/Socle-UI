import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface TabBarItem {
  label: string;
  icon: string;
  link?: string;
  badge?: number;
}

@Component({
  selector: 'ui-tab-bar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './tab-bar.component.html',
  styleUrl: './tab-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabBarComponent {
  readonly items = input.required<TabBarItem[]>();
  readonly active = input<string>('');
  /** Nom de la navigation pour les lecteurs d'écran (RGAA 12.2). */
  readonly label = input('Navigation');
}
