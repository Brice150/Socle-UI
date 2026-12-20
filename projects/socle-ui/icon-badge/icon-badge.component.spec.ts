import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { IconBadgeComponent } from './icon-badge.component';

describe('IconBadgeComponent', () => {
  let component: IconBadgeComponent;
  let fixture: ComponentFixture<IconBadgeComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(IconBadgeComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('icon', 'bxs-leaf');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the small accent badge by default', () => {
    const badge: HTMLElement =
      fixture.nativeElement.querySelector('.ui-icon-badge');

    expect(badge.classList).toContain('ui-icon-badge-sm');
    expect(badge.querySelector('i')?.className).toContain('bxs-leaf');
    expect(badge.style.color).toBe('');
    expect(badge.style.backgroundColor).toBe('');
  });

  it('should tint the badge with the given color', () => {
    fixture.componentRef.setInput('color', '#84cc16');
    fixture.detectChanges();

    const badge: HTMLElement =
      fixture.nativeElement.querySelector('.ui-icon-badge');

    expect(component.tint()).toBe('#84cc161f');
    expect(badge.style.color).toBe('rgb(132, 204, 22)');
    expect(badge.style.backgroundColor).not.toBe('');
  });

  it('should drop the small modifier for the medium size', () => {
    fixture.componentRef.setInput('size', 'md');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.ui-icon-badge').classList,
    ).not.toContain('ui-icon-badge-sm');
  });
});
