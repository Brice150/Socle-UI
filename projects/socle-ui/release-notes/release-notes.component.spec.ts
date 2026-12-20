import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import {
  Release,
  releaseAnchor,
  ReleaseNotesComponent,
} from './release-notes.component';

const RELEASES: Release[] = [
  {
    version: '2.0.0',
    date: '2026-12-20',
    summary: 'Nouvelle interface.',
    changes: [
      { type: 'fix', text: 'Correction du calendrier' },
      { type: 'feature', text: 'Page Nouveautés' },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-10-02',
    changes: [{ type: 'improvement', text: 'Menus plus rapides' }],
  },
  { version: '1.0.0', date: '2026-01-15', changes: [] },
];

describe('ReleaseNotesComponent', () => {
  let fixture: ComponentFixture<ReleaseNotesComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(ReleaseNotesComponent);
    fixture.componentRef.setInput('releases', RELEASES);
    fixture.componentRef.setInput('current', '2.0.0');
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  it('liste chaque version avec une ancre et une date lisible', () => {
    const items = element.querySelectorAll('.release');

    expect(items.length).toBe(3);
    expect(items[0].id).toBe('v2-0-0');
    expect(items[0].querySelector('h2')?.textContent).toContain('2.0.0');
    expect(items[0].querySelector('time')?.getAttribute('datetime')).toBe(
      '2026-12-20',
    );
    expect(items[0].querySelector('time')?.textContent).toContain(
      '20 décembre 2026',
    );
  });

  it('signale la version actuelle et la nature de chaque montee', () => {
    const items = element.querySelectorAll('.release');

    expect(items[0].textContent).toContain('Version actuelle');
    expect(items[0].textContent).toContain('Version majeure');
    expect(items[1].textContent).not.toContain('Version actuelle');
    expect(items[1].textContent).toContain('Version mineure');
    expect(items[2].querySelectorAll('.ui-badge').length).toBe(0);
  });

  it('regroupe les changements par nature, nouveautes en premier', () => {
    const titles = [
      ...element.querySelectorAll('.release')[0].querySelectorAll('h3'),
    ].map((title) => title.textContent?.trim());

    expect(titles).toEqual(['Nouveautés', 'Corrections']);
  });

  it('construit des ancres sans point', () => {
    expect(releaseAnchor('1.10.2')).toBe('v1-10-2');
  });
});
