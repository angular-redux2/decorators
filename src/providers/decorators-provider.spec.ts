/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { EnvironmentInjector } from '@angular/core';

/**
 * Imports
 */

import { rootStore } from '../components/store.component';
import { NgRedux, provideNgRedux } from '@angular-redux2/store';
import { provideNgReduxDecorators } from './decorators.provider';
import { createEnvironmentInjector, Injector } from '@angular/core';

/**
 * Tests
 */

function start(): EnvironmentInjector {
    return createEnvironmentInjector(
        [ provideNgRedux({ reducer: (state = { counter: 0 }) => state }), provideNgReduxDecorators() ],
        <EnvironmentInjector> Injector.create({ providers: [] })
    );
}

describe('provideNgReduxDecorators', () => {
    test('should hand the store of the injector to the decorators', () => {
        const injector = start();

        expect(rootStore()).toBe(injector.get(NgRedux));
    });

    test('should clear the store when the injector is destroyed', () => {
        start().destroy();

        expect(() => rootStore()).toThrow('provideNgReduxDecorators');
    });

    test('should keep the store of a newer injector when an older one is destroyed', () => {
        const older = start();
        const newer = start();
        older.destroy();

        expect(rootStore()).toBe(newer.get(NgRedux));
    });
});
