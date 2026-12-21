import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
} from '@angular/core';
import { TextareaComponent } from '@brice150/socle-ui/textarea';

export type QuickAddMobileLayout = 'stack' | 'wrap' | 'inline';

@Component({
  selector: 'ui-quick-add',
  imports: [TextareaComponent],
  templateUrl: './quick-add.component.html',
  styleUrl: './quick-add.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickAddComponent {
  readonly placeholder = input('');
  readonly label = input('Ajouter');
  readonly card = input(true);
  readonly mobileLayout = input<QuickAddMobileLayout>('stack');
  readonly value = model('');
  readonly add = output<void>();
}
