import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { TabBarComponent } from './tab-bar.component';

describe('TabBarComponent', () => {
  let component: TabBarComponent;
  let fixture: ComponentFixture<TabBarComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(TabBarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      { label: "Aujourd'hui", icon: 'bxs-dashboard' },
      { label: 'Finance', icon: 'bxs-credit-card-alt' },
      { label: 'Plus', icon: 'bx-dots-horizontal-rounded' },
    ]);
    fixture.componentRef.setInput('active', 'Finance');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render one item per tab', () => {
    expect(
      fixture.nativeElement.querySelectorAll('.ui-tabbar-item').length,
    ).toBe(3);
  });

  it('should mark the active tab', () => {
    const active = fixture.nativeElement.querySelectorAll(
      '.ui-tabbar-item.is-active',
    );

    expect(active.length).toBe(1);
    expect(active[0].textContent).toContain('Finance');
  });
});
