import { OverlayModule } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const pad = (value: number): string => String(value).padStart(2, '0');

const grid = (step: number, selected: string): string[] => {
  const list = Array.from({ length: Math.ceil(60 / step) }, (unused, index) =>
    pad(index * step),
  );

  if (selected && !list.includes(selected)) {
    list.push(selected);
    list.sort();
  }

  return list;
};

let nextTimeId = 0;

@Component({
  selector: 'ui-time-field',
  imports: [OverlayModule],
  templateUrl: './time-field.component.html',
  styleUrl: './time-field.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TimeFieldComponent),
      multi: true,
    },
  ],
})
export class TimeFieldComponent implements ControlValueAccessor {
  /** Largeur du champ (« 8rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  readonly label = input<string>();
  readonly placeholder = input('Choisir une heure');
  readonly minuteStep = input(5);
  readonly secondStep = input(5);
  readonly withSeconds = input(false);
  readonly withNow = input(true);
  readonly icon = input('bx-time-five');
  readonly hint = input<string>();
  readonly error = input<string>();
  readonly value = model<string>('');

  readonly panelId = `ui-time-panel-${nextTimeId++}`;
  readonly hours = Array.from({ length: 24 }, (unusedHour, hour) => pad(hour));
  readonly open = signal(false);
  readonly disabled = signal(false);

  private readonly injector = inject(Injector);
  private readonly trigger =
    viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly hourList = viewChild<ElementRef<HTMLElement>>('hourList');
  private readonly minuteList =
    viewChild<ElementRef<HTMLElement>>('minuteList');
  private readonly secondList =
    viewChild<ElementRef<HTMLElement>>('secondList');

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  readonly selectedHour = computed(() => this.value().slice(0, 2));
  readonly selectedMinute = computed(() => this.value().slice(3, 5));
  readonly selectedSecond = computed(() => this.value().slice(6, 8));

  readonly step = computed(() => Math.min(Math.max(this.minuteStep(), 1), 30));

  readonly minutes = computed(() => grid(this.step(), this.selectedMinute()));

  readonly seconds = computed(() =>
    grid(Math.min(Math.max(this.secondStep(), 1), 30), this.selectedSecond()),
  );

  writeValue(value: string | null): void {
    this.value.set(this.normalize(value));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  toggle(): void {
    if (this.disabled()) {
      return;
    }

    if (this.open()) {
      this.close();
      return;
    }

    this.open.set(true);

    afterNextRender(
      () => {
        this.centerSelection(this.hourList());
        this.centerSelection(this.minuteList());
        this.centerSelection(this.secondList());
      },
      { injector: this.injector },
    );
  }

  close(): void {
    this.open.set(false);
    this.onTouched();
  }

  pickHour(hour: string): void {
    this.commit(
      this.compose(hour, this.selectedMinute(), this.selectedSecond()),
    );
  }

  pickMinute(minute: string): void {
    this.commit(
      this.compose(this.selectedHour(), minute, this.selectedSecond()),
    );

    if (!this.withSeconds()) {
      this.close();
      this.trigger().nativeElement.focus();
    }
  }

  pickSecond(second: string): void {
    this.commit(
      this.compose(this.selectedHour(), this.selectedMinute(), second),
    );
    this.close();
    this.trigger().nativeElement.focus();
  }

  pickNow(): void {
    const step = this.step();
    const now = new Date();

    if (!this.withSeconds()) {
      now.setMinutes(Math.round(now.getMinutes() / step) * step, 0, 0);
    }

    this.commit(
      this.compose(
        pad(now.getHours()),
        pad(now.getMinutes()),
        pad(now.getSeconds()),
      ),
    );
    this.close();
    this.trigger().nativeElement.focus();
  }

  clear(): void {
    this.commit('');
    this.close();
  }

  private compose(hour: string, minute: string, second: string): string {
    const base = `${hour || '00'}:${minute || '00'}`;

    return this.withSeconds() ? `${base}:${second || '00'}` : base;
  }

  private centerSelection(list: ElementRef<HTMLElement> | undefined): void {
    const container = list?.nativeElement;
    const option = container?.querySelector<HTMLElement>('.is-selected');

    if (!container || !option) {
      return;
    }

    container.scrollTop =
      option.offsetTop - container.clientHeight / 2 + option.clientHeight / 2;
  }

  private commit(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  private normalize(value: string | null): string {
    if (!value) {
      return '';
    }

    const [hours, minutes, seconds] = value.split(':');
    const parsed = Number(hours);

    if (!Number.isFinite(parsed)) {
      return '';
    }

    return this.compose(
      pad(Math.min(Math.max(parsed, 0), 23)),
      (minutes ?? '').slice(0, 2).padStart(2, '0'),
      (seconds ?? '').slice(0, 2).padStart(2, '0'),
    );
  }
}
