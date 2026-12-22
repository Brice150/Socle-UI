import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { NavRailComponent } from './nav-rail.component';

describe('NavRailComponent', () => {
  let component: NavRailComponent;
  let fixture: ComponentFixture<NavRailComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(NavRailComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      { label: "Aujourd'hui", icon: 'bxs-dashboard' },
      {
        label: 'Finance',
        icon: 'bxs-credit-card-alt',
        children: [{ label: 'Dépenses' }, { label: 'Investissements' }],
      },
    ]);
    fixture.componentRef.setInput('active', 'Finance');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should mark the active item', () => {
    const active = fixture.nativeElement.querySelectorAll(
      '.ui-navrail-item.is-active',
    );

    expect(active.length).toBe(1);
    expect(active[0].textContent).toContain('Finance');
  });

  it('should show the children of the active item only', () => {
    expect(
      fixture.nativeElement.querySelectorAll('.ui-navrail-sub button').length,
    ).toBe(2);

    fixture.componentRef.setInput('active', "Aujourd'hui");
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.ui-navrail-sub')).toBeFalsy();
  });
});
