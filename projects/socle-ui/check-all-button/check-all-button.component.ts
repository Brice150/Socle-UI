import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'ui-check-all-button',
  imports: [],
  templateUrl: './check-all-button.component.html',
  styleUrl: './check-all-button.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckAllButtonComponent {
  readonly allChecked = input(false);
  readonly ghost = input(false);
  readonly toggleAll = output<void>();
}
