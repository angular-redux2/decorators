/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { Observable } from 'rxjs';

/**
 * The path of keys that leads from the state to a nested value.
 *
 * @remarks
 * Each key reads one level deeper, and a missing level makes the whole selection `undefined`.
 *
 * @example
 * ```ts
 * const path: PathSelectorType = [ 'users', 'u1', 'name' ];
 * ```
 *
 * @since 1.0.0
 */

export type PathSelectorType = Array<string | number>;

/**
 * The single key that reads one top-level value of the state.
 *
 * @remarks
 * It reads `state[key]` and returns `undefined` for a missing state.
 *
 * @example
 * ```ts
 * const key: PropertySelectorType = 'counter';
 * ```
 *
 * @since 1.0.0
 */

export type PropertySelectorType = string | number | symbol;

/**
 * The function that maps the state to the selected value.
 *
 * @typeParam RootState - The type of the state the function reads
 * @typeParam State - The type of the selected value
 *
 * @remarks
 * It is the only selector form that type-checks the selected value against the state.
 *
 * @example
 * ```ts
 * const size: FunctionSelectorType<AppState, number> = (state) => state.items.length;
 * ```
 *
 * @since 1.0.0
 */

export type FunctionSelectorType<RootState, State> = (state: RootState) => State;

/**
 * Any of the three selector forms that the select decorators accept.
 *
 * @typeParam RootState - The type of the state a function selector reads
 * @typeParam State - The type of the selected value
 *
 * @remarks
 * A key reads one level, a path walks several levels, and a function maps the state itself.
 *
 * @example
 * ```ts
 * @Select('counter') readonly count$: Observable<number>;
 * @Select([ 'user', 'name' ]) readonly name$: Observable<string>;
 * @Select((state: AppState) => state.items.length) readonly size$: Observable<number>;
 * ```
 *
 * @see PathSelectorType
 * @see PropertySelectorType
 * @see FunctionSelectorType
 *
 * @since 1.0.0
 */

export type SelectorType<RootState, State> = PropertySelectorType | PathSelectorType | FunctionSelectorType<RootState, State>;

/**
 * The equality check that decides whether a new value counts as a change.
 *
 * @typeParam T - The type of the compared values
 *
 * @remarks
 * Returning `true` treats the two values as equal, so the selection skips the new one.
 * Without one, the selection compares with `Object.is`.
 *
 * @example
 * ```ts
 * const sameIds: ComparatorType<Array<Item>> = (previous, next) => previous.length === next.length;
 * ```
 *
 * @since 1.0.0
 */

export type ComparatorType<T = unknown> = (previous: T, next: T) => boolean;

/**
 * The function that `Select$` uses to derive a new observable from a selection.
 *
 * @typeParam RootState - The type of the selected value that the transformer receives
 * @typeParam FragmentStore - The type of the value that the derived observable emits
 *
 * @remarks
 * The second argument is the decorated instance, so a transformer can read other members of the class.
 *
 * @example
 * ```ts
 * const debounceAndTriple: TransformerType<number, number> = (count$) => count$.pipe(
 *     debounceTime(300),
 *     map((count) => count * 3)
 * );
 * ```
 *
 * @since 1.0.0
 */

export type TransformerType<RootState, FragmentStore> = (store$: Observable<RootState>, scope: unknown) => Observable<FragmentStore>;
