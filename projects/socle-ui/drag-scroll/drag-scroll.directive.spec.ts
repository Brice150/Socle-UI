import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';
import { DragScrollDirective } from './drag-scroll.directive';

@Component({
  imports: [DragScrollDirective],
  template: '<div uiDragScroll><span></span></div>',
})
class HostComponent {}

describe('DragScrollDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let track: HTMLElement;

  function press(pageX: number): void {
    track.dispatchEvent(
      new MouseEvent('mousedown', { clientX: pageX, bubbles: true }),
    );
  }

  function move(pageX: number): MouseEvent {
    const event = new MouseEvent('mousemove', {
      clientX: pageX,
      bubbles: true,
      cancelable: true,
    });
    track.dispatchEvent(event);
    return event;
  }

  function clickInside(): MouseEvent {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    track.querySelector('span')?.dispatchEvent(event);
    return event;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    track = fixture.debugElement.query(By.css('div')).nativeElement;
  });

  it('marque le rail pendant le glissement', () => {
    press(100);

    expect(track.classList.contains('dragging')).toBe(true);

    track.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));

    expect(track.classList.contains('dragging')).toBe(false);
  });

  it('relache aussi le rail quand la souris en sort', () => {
    press(100);
    track.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));

    expect(track.classList.contains('dragging')).toBe(false);
  });

  it('fait defiler le rail dans le sens inverse du geste', () => {
    track.scrollLeft = 50;
    press(100);

    move(70);

    expect(track.scrollLeft).toBe(80);
  });

  it('ignore un mouvement sans bouton enfonce', () => {
    const event = move(70);

    expect(event.defaultPrevented).toBe(false);
    expect(track.scrollLeft).toBe(0);
  });

  it('empeche le glisser-deposer natif', () => {
    const event = new MouseEvent('dragstart', {
      bubbles: true,
      cancelable: true,
    });
    track.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it('avale le clic qui termine un vrai glissement', () => {
    press(100);
    move(140);

    expect(clickInside().defaultPrevented).toBe(true);
  });

  it('laisse passer le clic apres un geste immobile', () => {
    press(100);
    move(102);

    expect(clickInside().defaultPrevented).toBe(false);
  });

  it('ne bloque qu une fois le clic apres un glissement', () => {
    press(100);
    move(140);
    clickInside();

    expect(clickInside().defaultPrevented).toBe(false);
  });

  it('cesse d ecouter une fois retire du gabarit', () => {
    press(100);
    move(140);
    fixture.destroy();

    expect(clickInside().defaultPrevented).toBe(false);
  });
});
