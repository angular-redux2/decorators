/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { EnvironmentProviders } from '@angular/core';
import type { StoreInterface } from '@angular-redux2/store';

/**
 * Imports
 */

import { NgRedux } from '@angular-redux2/store';
import { setRootStore } from '../components/store.component';
import { DestroyRef, inject, makeEnvironmentProviders, provideEnvironmentInitializer } from '@angular/core';

/**
 * Hands the {@link NgRedux} store of the application to the decorators.
 *
 * @returns The environment providers to add next to `provideNgRedux`
 *
 * @remarks
 * A decorator runs outside the injection context, so it cannot call `inject`.
 * This provider reads the store when the application starts and keeps it for the decorators,
 * and it clears the store when the application is destroyed, so one test never reads the store of another.
 * Add it after `provideMockNgRedux` in a test, and the decorators read the mock.
 *
 * @example
 * ```ts
 * export const appConfig: ApplicationConfig = {
 *     providers: [
 *         provideNgRedux({ reducer: rootReducer }),
 *         provideNgReduxDecorators()
 *     ]
 * };
 * ```
 *
 * @see Select
 * @see Dispatch
 *
 * @since 1.0.0
 */

export function provideNgReduxDecorators(): EnvironmentProviders {
    return makeEnvironmentProviders([
        provideEnvironmentInitializer(() => {
            const release = setRootStore(<StoreInterface<unknown>> <unknown> inject(NgRedux));
            inject(DestroyRef).onDestroy(release);
        })
    ]);
}
