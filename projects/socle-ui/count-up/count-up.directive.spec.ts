import {
  Component,
  PLATFORM_ID,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COUNT_UP_DURATION_MS, CountUpDirective } from './count-up.directive';

@Component({
  imports: [CountUpDirective],
  template: '<span [uiCountUp]="value()"></span>',
})
class HostComponent {
  readonly value = signal('0');
}

describe('CountUpDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let frames: FrameRequestCallback[];
  let now: number;

  async function mount(platform = 'browser'): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  }

  function show(value: string): void {
    fixture.componentInstance.value.set(value);
    fixture.detectChanges();
  }

  function text(): string {
    return fixture.nativeElement.querySelector('span').textContent;
  }

  function runFrame(elapsed: number): void {
    now += elapsed;
    const pending = frames;
    frames = [];
    pending.forEach((callback) => callback(now));
  }

  beforeEach(() => {
    frames = [];
    now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback);
      return frames.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('lecture', () => {
    it('isole le prefixe, le nombre et le suffixe', () => {
      expect(CountUpDirective.parse('+1 234,56 €')).toEqual({
        prefix: '+',
        value: 1234.56,
        decimals: 2,
        separator: ' ',
        decimalMark: ',',
        suffix: ' €',
      });
    });

    it('garde le signe negatif dans le nombre', () => {
      expect(CountUpDirective.parse('-12 séances')?.value).toBe(-12);
    });

    it('ignore les textes sans nombre unique', () => {
      expect(CountUpDirective.parse('—')).toBeNull();
      expect(CountUpDirective.parse('12:30')).toBeNull();
      expect(CountUpDirective.parse('3/5')).toBeNull();
    });

    it('ignore ce qui ressemble a une annee', () => {
      expect(CountUpDirective.parse('2026')).toBeNull();
      expect(CountUpDirective.parse('2 026')?.value).toBe(2026);
    });
  });

  describe('ecriture', () => {
    it('regroupe les milliers comme le texte d origine', () => {
      const parsed = CountUpDirective.parse('12 500,0 kg')!;

      expect(CountUpDirective.format(parsed, 3456.78)).toBe('3 456,8 kg');
    });

    it('n affiche pas de zero negatif', () => {
      const parsed = CountUpDirective.parse('-5')!;

      expect(CountUpDirective.format(parsed, -0.2)).toBe('0');
      expect(CountUpDirective.format(parsed, -3)).toBe('-3');
    });
  });

  describe('animation', () => {
    it('monte jusqu a la valeur puis rend le texte exact', async () => {
      await mount();

      show('1 000 kcal');

      expect(text()).toBe('0 kcal');

      runFrame(COUNT_UP_DURATION_MS / 2);

      expect(text()).toBe('875 kcal');

      runFrame(COUNT_UP_DURATION_MS);

      expect(text()).toBe('1 000 kcal');
    });

    it('repart de la derniere valeur affichee', async () => {
      await mount();
      show('10');
      runFrame(COUNT_UP_DURATION_MS);

      show('20');

      expect(text()).toBe('10');
    });

    it('ecrit directement un texte non numerique ou inchange', async () => {
      await mount();

      show('—');
      expect(text()).toBe('—');

      show('0');
      runFrame(COUNT_UP_DURATION_MS / 2);
      expect(text()).toBe('0');
    });

    it('n anime pas quand le mouvement est reduit', async () => {
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
      await mount();

      show('42 %');
      runFrame(COUNT_UP_DURATION_MS / 2);

      expect(text()).toBe('42 %');
    });

    it('n anime pas hors navigateur', async () => {
      await mount('server');

      show('42');
      runFrame(COUNT_UP_DURATION_MS / 2);

      expect(text()).toBe('42');
    });

    it('arrete l animation a la destruction', async () => {
      await mount();
      show('42');

      fixture.destroy();

      expect(cancelAnimationFrame).toHaveBeenCalled();
    });
  });
});
