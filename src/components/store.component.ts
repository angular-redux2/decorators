/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { Reducer } from 'redux';
import type { PathType, StoreInterface, SubStoreInterface } from '@angular-redux2/store';

/**
 * The key on a class constructor that holds the reducer from `Substore`.
 *
 * @remarks
 * It is a symbol, so it never collides with a static member,
 * and a subclass inherits it through the constructor prototype chain.
 *
 * @since 1.0.0
 */

export const REDUCER = Symbol('ngReduxSubstoreReducer');

/**
 * The key on a decorated instance that holds its substore.
 *
 * @remarks
 * {@link storeOf} defines it the first time the instance has a path, and `Substore` destroys it in `ngOnDestroy`.
 *
 * @since 1.0.0
 */

export const SUBSTORE = Symbol('ngReduxSubstore');

/**
 * The decorated instance as the store lookup sees it.
 *
 * @remarks
 * Only `basePath` and the cached substore are read, so any class instance fits.
 *
 * @since 1.0.0
 */

interface DecoratedInterface {
    basePath?: () => PathType | null | undefined;
    [SUBSTORE]?: SubStoreInterface<unknown>;
}

/**
 * The root store that `provideNgReduxDecorators` handed over.
 *
 * @remarks
 * A decorator runs outside the injection context, so the store has to live in the module.
 * It is `undefined` until the provider runs and again after its injector is destroyed.
 *
 * @since 1.0.0
 */

let root: StoreInterface<unknown> | undefined;

/**
 * Sets the root store that every decorated member falls back to.
 *
 * @param store - The store to use
 * @returns The function that clears the store again
 *
 * @remarks
 * `provideNgReduxDecorators` calls it when the application starts and calls the result when the application is destroyed.
 * The result clears the store only while it is still the current one,
 * so destroying an old application never clears the store of a newer one.
 *
 * @since 1.0.0
 */

export function setRootStore(store: StoreInterface<unknown>): () => void {
    root = store;

    return (): void => {
        if (root === store) root = undefined;
    };
}

/**
 * Returns the root store.
 *
 * @returns The store that the provider handed over
 *
 * @throws Error - When `provideNgReduxDecorators` has not run yet
 *
 * @remarks
 * The error names the missing provider, which replaces the `undefined` read that would fail later and further away.
 *
 * @since 1.0.0
 */

export function rootStore(): StoreInterface<unknown> {
    if (!root) throw new Error('@angular-redux2/decorators: add provideNgReduxDecorators() next to provideNgRedux()');

    return root;
}

/**
 * Returns the store that the decorated members of an instance operate on.
 *
 * @param instance - The decorated instance
 * @returns The substore of the instance, or the root store
 *
 * @remarks
 * The instance gets a substore when its class carries `Substore` and `basePath()` returns a path.
 * Until then, it uses the root store, as in 5.x.
 * The substore is created once, and its path is a function that calls `basePath()` again,
 * so a later change of the path needs no new substore.
 * A dispatch always uses the current path.
 * A selection moves to a new path at the next state change,
 * or at once when `basePath()` reads a signal, such as a signal input.
 * When `basePath()` turns falsy again, the substore keeps the last path it had.
 *
 * @since 1.0.0
 */

export function storeOf(instance: object): StoreInterface<unknown> {
    const decorated = <DecoratedInterface> instance;
    if (decorated[SUBSTORE]) return decorated[SUBSTORE];

    const reducer = (<{ [REDUCER]?: Reducer }> <unknown> instance.constructor)[REDUCER];
    let path = reducer && decorated.basePath?.();
    if (!reducer || !path) return rootStore();

    const substore = rootStore().substore(() => <PathType> (path = decorated.basePath?.() || path), reducer);
    Object.defineProperty(instance, SUBSTORE, { value: substore, configurable: true });

    return substore;
}

/**
 * Turns a property of a prototype into a value created on the first read of each instance.
 *
 * @param target - The prototype that declares the property
 * @param key - The name of the property
 * @param create - The function that builds the value for an instance
 *
 * @remarks
 * The first read runs `create` and defines the result as an own property of the instance,
 * which hides the getter, so every later read is a plain property read.
 * A template that reads the property on every change detection pass pays for the getter once.
 *
 * @since 1.0.0
 */

export function defineLazy(target: object, key: PropertyKey, create: (instance: object) => unknown): void {
    Object.defineProperty(target, key, {
        get(this: object): unknown {
            const value = create(this);
            Object.defineProperty(this, key, { value, enumerable: true, configurable: true });

            return value;
        },
        enumerable: true,
        configurable: true
    });
}
