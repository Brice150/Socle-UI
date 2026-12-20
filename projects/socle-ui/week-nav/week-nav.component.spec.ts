import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { WeekNavComponent } from './week-nav.component';

describe('WeekNavComponent', () => {
  let component: WeekNavComponent;
  let fixture: ComponentFixture<WeekNavComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(WeekNavComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Semaine en cours');
    fixture.componentRef.setInput('range', '1 - 7 janvier');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
