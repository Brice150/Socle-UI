import { beforeEach, describe, expect, it } from 'vitest';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DisableScrollDirective } from './disable-scroll.directive';

@Component({
  imports: [DisableScrollDirective],
  template:
    '<input type="number" uiDisableScroll /><input type="text" uiDisableScroll />',
})
class HostComponent {}

describe('DisableScrollDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  function wheelOn(selector: string): WheelEvent {
    const event = new WheelEvent('wheel', { cancelable: true });
    fixture.debugElement
      .query(By.css(selector))
      .nativeElement.dispatchEvent(event);
    return event;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('bloque la molette sur un champ numérique', () => {
    expect(wheelOn('input[type=number]').defaultPrevented).toBe(true);
  });

  it('laisse passer la molette ailleurs', () => {
    expect(wheelOn('input[type=text]').defaultPrevented).toBe(false);
  });
});
