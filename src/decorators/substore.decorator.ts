/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { Reducer } from 'redux';

/**
 * Imports
 */

import { REDUCER, SUBSTORE } from '../components/store.component';

/**
 * Scopes the `Select`, `Select$`, `SelectSignal`, and `Dispatch` members of a class to a substore.
 *
 * @typeParam State - The type of the state below the base path
 * @param reducer - The local reducer of the substore
 * @returns A class decorator
 *
 * @remarks
 * The decorated class declares a `basePath` function that returns the path of its state in the root state.
 * While `basePath()` returns nothing, the members use the root store, as in 5.x.
 * The first member that reads the store after `basePath()` returns a path creates the substore.
 * A later change of the path reaches a dispatch at once,
 * and a selection at the next state change or at once when `basePath()` reads a signal.
 * `basePath` runs with the instance as `this`, so it may be a method or an arrow function field.
 * The decorator also wraps `ngOnDestroy` to destroy the substore,
 * so a subclass that overrides `ngOnDestroy` must call `super.ngOnDestroy()`.
 *
 * @example
 * ```ts
 * @Component({ template: '{{ loc$ | async }}' })
 * @Substore(userReducer)
 * class User {
 *     @Input() userId: string;
 *     @Select('loc') readonly loc$: Observable<number>;
 *
 *     basePath = () => this.userId ? [ 'users', this.userId ] : null;
 *
 *     @Dispatch
 *     addCode(lines: number) {
 *         return { type: 'ADD_LOC', payload: lines };
 *     }
 * }
 * ```
 *
 * @see Select
 * @see Dispatch
 *
 * @since 1.0.0
 */

export function Substore<State>(reducer: Reducer<State>): ClassDecorator {
    return (constructor) => {
        const prototype = <{ ngOnDestroy?: () => void; [SUBSTORE]?: { destroy(): void } }> constructor.prototype;
        const ngOnDestroy = prototype.ngOnDestroy;

        Object.defineProperty(constructor, REDUCER, { value: reducer, configurable: true });
        prototype.ngOnDestroy = function (this: typeof prototype): void {
            this[SUBSTORE]?.destroy();
            ngOnDestroy?.call(this);
        };
    };
}
