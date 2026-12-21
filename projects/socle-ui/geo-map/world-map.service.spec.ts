import { describe, expect, it, beforeEach } from 'vitest';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { WorldMapService } from './world-map.service';

describe('WorldMapService', () => {
  let service: WorldMapService;
  let http: HttpTestingController;

  beforeEach(async () => {
    await configureTestBed({ providers: [provideHttpClientTesting()] });
    service = TestBed.inject(WorldMapService);
    http = TestBed.inject(HttpTestingController);
  });

  it('passe de « loading » à « ready » une fois les formes lues', () => {
    let shapes: unknown;
    service.getShapes().subscribe((value) => (shapes = value));
    expect(service.status()).toBe('loading');

    http.expectOne('/assets/data/world-map.json').flush({ '250': {} });

    expect(service.status()).toBe('ready');
    expect(shapes).toEqual({ '250': {} });
  });

  it('passe à « error » et rend une carte vide si le fichier manque', () => {
    let shapes: unknown;
    service.getShapes().subscribe((value) => (shapes = value));

    http
      .expectOne('/assets/data/world-map.json')
      .flush('', { status: 404, statusText: 'Not Found' });

    expect(service.status()).toBe('error');
    expect(shapes).toEqual({});
  });
});
