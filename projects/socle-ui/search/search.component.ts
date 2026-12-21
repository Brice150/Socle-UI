import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
} from '@angular/core';

let nextSearchId = 0;

@Component({
  selector: 'ui-search',
  imports: [],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchComponent {
  readonly placeholder = input('Rechercher…');
  readonly label = input<string>();
  readonly value = model<string>('');
  readonly cleared = output<void>();

  readonly fieldId = `ui-search-${nextSearchId++}`;

  handleInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  clear(): void {
    this.value.set('');
    this.cleared.emit();
  }
}
