/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { Observable } from 'rxjs';
import type { ComparatorType, SelectorType, TransformerType } from '../interfaces/decorators.interface';

/**
 * Imports
 */

import { distinctUntilChanged } from 'rxjs';
import { defineLazy, storeOf } from '../components/store.component';

/**
 * Turns any selector form into a function from the state to the selected value.
 *
 * @typeParam State - The type of the selected value
 * @param selector - The key, path, or function that locates the value
 * @returns A function that takes the state and returns the selected value
 *
 * @remarks
 * A function is returned as it is.
 * A path walks the state one key at a time and stops with `undefined` at the first missing level.
 * A key reads one level and returns `undefined` for a missing state.
 *
 * @example
 * ```ts
 * resolveSelector([ 'one', 'two' ])({ one: { two: 2 } }); // 2
 * resolveSelector('one')({ one: 1 });                      // 1
 * ```
 *
 * @since 1.0.0
 */

export function resolveSelector<State>(selector: SelectorType<never, State>): (state: unknown) => State {
    if (typeof selector === 'function') return <(state: unknown) => State> selector;
    if (Array.isArray(selector)) {
        return (state) => <State> selector.reduce<unknown>((value, key) => (<Record<PropertyKey, unknown> | undefined> value)?.[key], state);
    }

    return (state) => <State> (<Record<PropertyKey, unknown> | undefined> state)?.[selector];
}

/**
 * Replaces the decorated property with an observable of a slice of the state.
 *
 * @typeParam T - The type of the selected value
 * @typeParam RootState - The type of the state a function selector reads, inferred from its parameter
 * @param selector - The key, path, or function that locates the value, defaulting to the property name
 * @param comparator - The equality check that decides whether a new value is emitted
 * @returns A property decorator
 *
 * @remarks
 * Without a selector, the property name becomes a key, with one trailing `$` removed, so `count$` selects `count`.
 * The observable comes from `select$` of the store, so it emits the current value on subscribe and every change after it.
 * The first read creates it from the substore of the instance when one applies, and from the root store otherwise.
 * Every later read returns the same observable.
 *
 * @example
 * ```ts
 * class Counter {
 *     @Select() readonly count$: Observable<number>;                    // selects 'count'
 *     @Select([ 'user', 'name' ]) readonly name$: Observable<string>;   // selects a path
 *     @Select((state: AppState) => state.items.length) readonly size$: Observable<number>;
 * }
 * ```
 *
 * @see Select$
 * @see SelectSignal
 *
 * @since 1.0.0
 */

export function Select<T, RootState = unknown>(selector?: SelectorType<RootState, T>, comparator?: ComparatorType<T>): PropertyDecorator {
    return (target, key) => {
        const select = resolveSelector(selector ?? String(key).replace(/\$$/, ''));
        defineLazy(target, key, (instance) => storeOf(instance).select$(select, { equal: comparator }));
    };
}

/**
 * Replaces the decorated property with a selection that runs through an observable transformer.
 *
 * @typeParam S - The type of the selected value that the transformer receives
 * @typeParam T - The type of the value that the transformed observable emits
 * @typeParam RootState - The type of the state a function selector reads, inferred from its parameter
 * @param selector - The key, path, or function that locates the value
 * @param transformer - The function that derives a new observable from the selection
 * @param comparator - The equality check applied after the transformer
 * @returns A property decorator
 *
 * @remarks
 * Reach for it over {@link Select} when the value needs an RxJS operator, such as a debounce, rather than a mapping.
 * The transformer receives the selection and the decorated instance,
 * and its result goes through `distinctUntilChanged` with the comparator.
 * The selector is required, since the property name does not serve as a default here.
 *
 * @example
 * ```ts
 * const debounceAndTriple: TransformerType<number, number> = (count$) => count$.pipe(
 *     debounceTime(300),
 *     map((count) => count * 3)
 * );
 *
 * class Counter {
 *     @Select$('count', debounceAndTriple) readonly tripled$: Observable<number>;
 * }
 * ```
 *
 * @see Select
 * @see TransformerType
 *
 * @since 1.0.0
 */

export function Select$<S, T = S, RootState = unknown>(
    selector: SelectorType<RootState, S>, transformer: TransformerType<S, T>, comparator?: ComparatorType<T>
): PropertyDecorator {
    const select = resolveSelector(selector);

    return (target, key) => defineLazy(target, key, (instance) => storeOf(instance).select$(select).pipe(
        (selection$: Observable<S>) => transformer(selection$, instance),
        distinctUntilChanged(comparator)
    ));
}

/**
 * Replaces the decorated property with a signal of a slice of the state.
 *
 * @typeParam T - The type of the selected value
 * @typeParam RootState - The type of the state a function selector reads, inferred from its parameter
 * @param selector - The key, path, or function that locates the value, defaulting to the property name
 * @param comparator - The equality check that decides whether a new value is a change
 * @returns A property decorator
 *
 * @remarks
 * It is the signal counterpart of {@link Select}, so a template reads the value without the `async` pipe.
 * Without a selector, the property name becomes a key as it is, so `count` selects `count`.
 * The signal is a `computed` from `select` of the store, created on the first read and kept afterward.
 * It is the closest step to `injectSelect`, which needs neither the decorator nor the `tsconfig.json` setting.
 *
 * @example
 * ```ts
 * @Component({ template: '{{ count() }} / {{ name() }}' })
 * class Counter {
 *     @SelectSignal() readonly count: Signal<number>;                  // selects 'count'
 *     @SelectSignal([ 'user', 'name' ]) readonly name: Signal<string>; // selects a path
 * }
 * ```
 *
 * @see Select
 *
 * @since 1.0.0
 */

export function SelectSignal<T, RootState = unknown>(selector?: SelectorType<RootState, T>, comparator?: ComparatorType<T>): PropertyDecorator {
    return (target, key) => {
        const select = resolveSelector(selector ?? String(key));
        defineLazy(target, key, (instance) => storeOf(instance).select(select, { equal: comparator }));
    };
}
