import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { TraceLineComponent } from './trace-line.component';

describe('TraceLineComponent', () => {
  let fixture: ComponentFixture<TraceLineComponent>;
  let host: HTMLElement;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(TraceLineComponent);
    host = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('affiche une coche quand l etape est terminee', () => {
    expect(host.getAttribute('role')).toBe('listitem');
    expect(host.dataset['status']).toBe('done');
    expect(host.querySelector('.indicator')?.className).toContain('bx-check');
    expect(host.textContent).toContain('(terminé)');
  });

  it('tourne pendant que l etape est en cours', () => {
    fixture.componentRef.setInput('status', 'running');
    fixture.detectChanges();

    expect(host.dataset['status']).toBe('running');
    expect(host.querySelector('.spinner')).toBeTruthy();
    expect(host.querySelector('.indicator')).toBeFalsy();
    expect(host.textContent).toContain('(en cours)');
  });

  it('signale un echec', () => {
    fixture.componentRef.setInput('status', 'error');
    fixture.detectChanges();

    expect(host.querySelector('.indicator')?.className).toContain(
      'bx-error-circle',
    );
  });

  it('affiche l icone et la description quand elles sont donnees', () => {
    expect(host.querySelector('.lead')).toBeFalsy();
    expect(host.querySelector('.description')).toBeFalsy();

    fixture.componentRef.setInput('icon', 'bx-plus');
    fixture.componentRef.setInput('description', '2 s');
    fixture.componentRef.setInput('wrap', true);
    fixture.detectChanges();

    expect(host.querySelector('.lead')?.className).toContain('bx-plus');
    expect(host.querySelector('.description')?.textContent).toBe('2 s');
    expect(host.querySelector('.title.wrap')).toBeTruthy();
  });
});
