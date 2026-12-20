import { beforeEach, describe, expect, it } from 'vitest';
import {
  Component,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { StrikeThroughDirective } from './strike-through.directive';

@Component({
  imports: [StrikeThroughDirective],
  template:
    '<span [uiStrikeThrough]="struck()" [strikeColor]="color()">Texte</span>',
})
class HostComponent {
  struck = signal(false);
  color = signal('red');
}

describe('StrikeThroughDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  function span(): HTMLElement {
    return fixture.debugElement.query(By.css('span')).nativeElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('ne barre rien par défaut', () => {
    expect(span().style.textDecoration).toBe('');
  });

  it('barre le texte avec la couleur demandée', () => {
    fixture.componentInstance.struck.set(true);
    fixture.detectChanges();

    expect(span().style.textDecoration).toBe('line-through');
    expect(span().style.getPropertyValue('text-decoration-color')).toBe('red');
    expect(span().style.getPropertyValue('text-decoration-thickness')).toBe(
      'var(--strike-thickness)',
    );
  });

  it('retire le style quand on décoche', () => {
    fixture.componentInstance.struck.set(true);
    fixture.detectChanges();
    fixture.componentInstance.struck.set(false);
    fixture.detectChanges();

    expect(span().style.textDecoration).toBe('');
  });
});
