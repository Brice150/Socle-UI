import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import {
  EnvironmentProviders,
  LOCALE_ID,
  Provider,
  provideZonelessChangeDetection,
} from '@angular/core';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

registerLocaleData(localeFr);

export interface TestBedOptions {
  providers?: (Provider | EnvironmentProviders)[];
  imports?: unknown[];
  deferBlockBehavior?: DeferBlockBehavior;
}

export function configureTestBed(options: TestBedOptions = {}): Promise<void> {
  return TestBed.configureTestingModule({
    imports: (options.imports ?? []) as never[],
    deferBlockBehavior: options.deferBlockBehavior,
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([{ path: '**', children: [] }]),
      provideHttpClient(),
      { provide: LOCALE_ID, useValue: 'fr-FR' },
      ...(options.providers ?? []),
    ],
  }).compileComponents();
}
