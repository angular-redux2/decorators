/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { Action } from 'redux';

/**
 * Imports
 */

import { storeOf } from '../components/store.component';

/**
 * The shape of any method or function property that `Dispatch` wraps.
 *
 * @since 1.0.0
 */

type MethodType = (...args: Array<unknown>) => unknown;

/**
 * Wraps a function so that every call dispatches its result.
 *
 * @param method - The function that builds the action
 * @returns The dispatching function
 *
 * @remarks
 * A result of exactly `false` skips the dispatch, and the wrapper returns the result either way.
 * The store is looked up on each call, so a substore that appears later still receives the action.
 *
 * @since 1.0.0
 */

function dispatching(method: MethodType): MethodType {
    return function (this: object, ...args: Array<unknown>): unknown {
        const result = method.apply(this, args);
        if (result !== false) storeOf(this).dispatch(<Action> result);

        return result;
    };
}

/**
 * Dispatches the return value of the decorated method to the store.
 *
 * @param target - The prototype of the decorated class
 * @param key - The name of the decorated method or function property
 * @param descriptor - The descriptor of a method, absent for a property
 * @returns The descriptor that wraps the method
 *
 * @remarks
 * Every call runs the original function and dispatches its result, unless the result is exactly `false`.
 * The store is the substore of the instance when its class carries `Substore` and `basePath()` returns a path,
 * and the root store otherwise.
 * On a function property, such as an arrow function field, each instance wraps the function that it assigns.
 * Redux throws for a result that is not a plain action, such as `undefined` from a method that returns nothing.
 *
 * @example
 * ```ts
 * class Counter {
 *     @Dispatch
 *     increment(by: number) {
 *         return { type: 'INCREMENT', payload: by };
 *     }
 *
 *     @Dispatch
 *     reset = () => ({ type: 'RESET' });
 * }
 *
 * counter.increment(2); // dispatches { type: 'INCREMENT', payload: 2 }
 * counter.reset();      // dispatches { type: 'RESET' }
 * ```
 *
 * @see Substore
 *
 * @since 1.0.0
 */

export function Dispatch(target: object, key: PropertyKey): void;
export function Dispatch(target: object, key: PropertyKey, descriptor: PropertyDescriptor): PropertyDescriptor;
export function Dispatch(target: object, key: PropertyKey, descriptor?: PropertyDescriptor): PropertyDescriptor | void {
    if (descriptor) return { ...descriptor, value: dispatching(descriptor.value) };

    Object.defineProperty(target, key, {
        set(this: object, method: MethodType): void {
            Object.defineProperty(this, key, { value: dispatching(method), writable: true, enumerable: true, configurable: true });
        },
        configurable: true
    });
}
