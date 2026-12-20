import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { UI_ASSISTANT } from '@brice150/socle-ui';

@Component({
  selector: 'ui-empty-state',
  imports: [],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  readonly text = input.required<string>();
  readonly icon = input('bx-folder-open');
  readonly actionLabel = input<string>();
  readonly aiPrompt = input<string>();
  readonly filtered = input(false);
  readonly action = output<void>();
  readonly resetEvent = output<void>();

  private assistant = inject(UI_ASSISTANT, { optional: true });

  /** Vide quand aucune demande n'est fournie ou qu'aucun assistant n'est branché. */
  readonly aiLabel = computed(() =>
    this.aiPrompt() && this.assistant
      ? `Laisser ${this.assistant.name()} commencer`
      : '',
  );

  askAssistant(): void {
    const prompt = this.aiPrompt();

    if (prompt) {
      this.assistant?.ask(prompt);
    }
  }
}
