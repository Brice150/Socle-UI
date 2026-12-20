import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SheetSwipeDirective } from './sheet-swipe.directive';

@Component({
  imports: [SheetSwipeDirective],
  template: `
    <div #sheet class="sheet" style="transform: translateX(4px)">
      <div
        class="handle"
        [uiSheetSwipe]="sheet"
        sheetSwipeMedia="(max-width: 600px)"
        (sheetDismiss)="dismissed.set(dismissed() + 1)"
      >
        <span class="title">Titre</span>
        <button type="button">Fermer</button>
      </div>
    </div>
  `,
})
class HostComponent {
  readonly dismissed = signal(0);
}

describe('SheetSwipeDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let sheet: HTMLElement;
  let mobile: boolean;
  let now: number;

  function pointer(type: string, clientY: number, target?: Element): void {
    const event = new MouseEvent(type, { clientY, bubbles: true, button: 0 });
    Object.defineProperty(event, 'pointerType', { value: 'touch' });
    (target ?? window).dispatchEvent(event);
  }

  function swipe(distance: number, duration: number, from?: Element): void {
    const start = from ?? fixture.nativeElement.querySelector('.title');
    pointer('pointerdown', 100, start);
    now += duration;
    pointer('pointermove', 100 + distance);
    pointer('pointerup', 100 + distance);
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    mobile = true;
    now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) => ({ matches: mobile, media: query }) as MediaQueryList,
    );

    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    sheet = fixture.nativeElement.querySelector('.sheet');
    Object.defineProperty(sheet, 'offsetHeight', { value: 600 });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('suit le doigt puis ferme la feuille au-dela du seuil', () => {
    pointer('pointerdown', 100, fixture.nativeElement.querySelector('.title'));
    pointer('pointermove', 180);

    expect(sheet.style.transform).toBe('translateX(4px) translateY(80px)');

    pointer('pointermove', 60);

    expect(sheet.style.transform).toBe('translateX(4px) translateY(0px)');

    now += 1000;
    pointer('pointermove', 260);
    pointer('pointerup', 260);

    expect(sheet.style.transform).toBe('translateX(4px) translateY(100%)');
    expect(fixture.componentInstance.dismissed()).toBe(0);

    vi.advanceTimersByTime(200);

    expect(fixture.componentInstance.dismissed()).toBe(1);
    expect(sheet.style.transform).toBe('translateX(4px)');
    expect(sheet.style.transition).toBe('');
  });

  it('revient en place sur un petit glissement lent', () => {
    swipe(60, 1000);

    expect(sheet.style.transform).toBe('translateX(4px)');

    vi.advanceTimersByTime(200);

    expect(fixture.componentInstance.dismissed()).toBe(0);
  });

  it('ferme sur un geste vif, meme court', () => {
    swipe(50, 40);
    vi.advanceTimersByTime(200);

    expect(fixture.componentInstance.dismissed()).toBe(1);
  });

  it('laisse les boutons de l en-tete cliquables', () => {
    swipe(300, 100, fixture.nativeElement.querySelector('button'));
    vi.advanceTimersByTime(200);

    expect(sheet.style.transform).toBe('translateX(4px)');
    expect(fixture.componentInstance.dismissed()).toBe(0);
  });

  it('ne fait rien hors mobile', () => {
    mobile = false;

    swipe(300, 100);
    vi.advanceTimersByTime(200);

    expect(sheet.style.transition).toBe('');
    expect(fixture.componentInstance.dismissed()).toBe(0);
  });

  it('ignore le bouton droit de la souris et un second appui', () => {
    const title = fixture.nativeElement.querySelector('.title');
    const right = new MouseEvent('pointerdown', {
      clientY: 100,
      bubbles: true,
      button: 2,
    });
    Object.defineProperty(right, 'pointerType', { value: 'mouse' });
    title.dispatchEvent(right);
    pointer('pointermove', 400);

    expect(sheet.style.transform).toBe('translateX(4px)');

    pointer('pointerdown', 100, title);
    pointer('pointerdown', 300, title);
    pointer('pointermove', 140);

    expect(sheet.style.transform).toBe('translateX(4px) translateY(40px)');

    now += 1000;
    pointer('pointercancel', 140);
    vi.advanceTimersByTime(200);

    expect(fixture.componentInstance.dismissed()).toBe(0);
  });

  it('retire ses ecouteurs a la destruction', () => {
    const remove = vi.spyOn(window, 'removeEventListener');

    pointer('pointerdown', 100, fixture.nativeElement.querySelector('.title'));
    fixture.destroy();

    expect(remove).toHaveBeenCalledWith(
      'pointermove',
      expect.any(Function),
      true,
    );
  });
});
