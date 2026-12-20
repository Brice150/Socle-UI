import { beforeEach, describe, expect, it } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { KanbanColumnComponent } from './kanban-column.component';

@Component({
  imports: [KanbanColumnComponent],
  template: `
    <ui-kanban-column
      title="En cours"
      icon="bx-list-check"
      color="#f59e0b"
      [count]="2"
    >
      <div class="ui-kanban-list">
        <span class="projected">Carte</span>
      </div>
    </ui-kanban-column>
  `,
})
class HostComponent {}

describe('KanbanColumnComponent', () => {
  let fixture: ComponentFixture<KanbanColumnComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(KanbanColumnComponent);
    fixture.componentRef.setInput('title', 'À faire');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the title, a muted count and no badge without icon', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.ui-section-title')?.textContent).toContain(
      'À faire',
    );
    expect(element.querySelector('.ui-badge-muted')?.textContent).toBe('0');
    expect(element.querySelector('.ui-icon-badge')).toBeNull();
    expect(element.getAttribute('title')).toBeNull();
  });

  it('should render the tinted badge and project the list', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const element: HTMLElement = host.nativeElement;
    const badge = element.querySelector<HTMLElement>('.ui-icon-badge');

    expect(badge?.querySelector('i')?.className).toContain('bx-list-check');
    expect(badge?.style.color).toBe('rgb(245, 158, 11)');
    expect(element.querySelector('.ui-badge-muted')?.textContent).toBe('2');
    expect(
      element.querySelector('.column .ui-kanban-list .projected'),
    ).not.toBeNull();
  });
});
