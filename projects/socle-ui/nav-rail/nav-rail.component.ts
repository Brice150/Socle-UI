import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface NavRailChild {
  label: string;
  link?: string;
}

export interface NavRailItem {
  label: string;
  icon: string;
  link?: string;
  badge?: number;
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

  isActive(item: NavRailItem): boolean {
    return item.label === this.active();
  }
}
