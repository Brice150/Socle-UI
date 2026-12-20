import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
} from '@angular/core';

export const COUNT_UP_DURATION_MS = 700;

const NUMBER_PATTERN = /^(\D*?)(-?\d(?:[\d\s]*\d)?)(?:([.,])(\d+))?(\D*)$/;

export interface CountUpNumber {
  prefix: string;
  value: number;
  decimals: number;
  separator: string;
  decimalMark: string;
  suffix: string;
}

@Directive({
  selector: '[uiCountUp]',
})
export class CountUpDirective {
  readonly uiCountUp = input.required<string>();

  private element: HTMLElement = inject(ElementRef).nativeElement;
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private frame = 0;
  private current = 0;

  constructor() {
    effect(() => this.render(this.uiCountUp()));
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  static parse(text: string): CountUpNumber | null {
    const match = NUMBER_PATTERN.exec(text);

    if (!match) {
      return null;
    }

    const [, prefix, integer, decimalMark = '', fraction = '', suffix] = match;
    const separator = integer.match(/\s/)?.[0] ?? '';
    const value = Number(
      `${integer.replace(/\s/g, '')}${fraction ? `.${fraction}` : ''}`,
    );

    if (!separator && !fraction && value >= 1900 && value <= 2100) {
      return null;
    }

    return {
      prefix,
      value,
      decimals: fraction.length,
      separator,
      decimalMark,
      suffix,
    };
  }

  static format(parsed: CountUpNumber, value: number): string {
    const fixed = Math.abs(value).toFixed(parsed.decimals);
    const [integer, fraction] = fixed.split('.');
    const grouped = parsed.separator
      ? integer.replace(/\B(?=(\d{3})+(?!\d))/g, parsed.separator)
      : integer;
    const sign = value < 0 && Number(fixed) !== 0 ? '-' : '';
    const digits = fraction
      ? `${grouped}${parsed.decimalMark}${fraction}`
      : grouped;

    return `${parsed.prefix}${sign}${digits}${parsed.suffix}`;
  }

  private render(text: string): void {
    cancelAnimationFrame(this.frame);

    const parsed = CountUpDirective.parse(text);
    const from = this.current;

    if (parsed) {
      this.current = parsed.value;
    }

    if (
      !parsed ||
      !this.isBrowser ||
      parsed.value === from ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      this.element.textContent = text;
      return;
    }

    const start = performance.now();
    this.element.textContent = CountUpDirective.format(parsed, from);

    const step = (now: number) => {
      const progress = Math.min((now - start) / COUNT_UP_DURATION_MS, 1);

      if (progress >= 1) {
        this.element.textContent = text;
        return;
      }

      const eased = 1 - Math.pow(1 - progress, 3);
      this.element.textContent = CountUpDirective.format(
        parsed,
        from + (parsed.value - from) * eased,
      );
      this.frame = requestAnimationFrame(step);
    };

    this.frame = requestAnimationFrame(step);
  }
}
