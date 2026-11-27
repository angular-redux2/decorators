/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { Observable } from 'rxjs';
import type { Signal } from '@angular/core';
import type { StoreInterface } from '@angular-redux2/store';

/**
 * Imports
 */

import { map } from 'rxjs';
import { NgRedux } from '@angular-redux2/store';
import { setRootStore } from '../components/store.component';
import { resolveSelector, Select, Select$, SelectSignal } from './select.decorator';

/**
 * Tests
 */

interface StateInterface {
    count: number;
    user: { name: string };
}

function createStore(): StoreInterface<StateInterface> {
    const store = <StoreInterface<StateInterface>> <unknown> new NgRedux<StateInterface>({
        reducer: (state = { count: 1, user: { name: 'Bob' } }, action: { type: string }) =>
            action.type === 'INCREMENT' ? { ...state, count: state.count + 1 } : state
    });
    setRootStore(store);

    return store;
}

function values<T>(observable: Observable<T>): Array<T> {
    const received: Array<T> = [];
    observable.subscribe((value) => received.push(value));

    return received;
}

describe('resolveSelector', () => {
    test.each`
        selector                                | state                    | expected
        ${ 'one' }                              | ${ { one: 1 } }          | ${ 1 }
        ${ 'one' }                              | ${ undefined }           | ${ undefined }
        ${ [ 'one', 'two' ] }                   | ${ { one: { two: 2 } } } | ${ 2 }
        ${ [ 'one', 'two' ] }                   | ${ { one: null } }       | ${ undefined }
        ${ (state: { one: number }) => state.one } | ${ { one: 3 } }       | ${ 3 }
    `('should read $expected for the selector $selector', ({ selector, state, expected }: any) => {
        expect(resolveSelector(selector)(state)).toBe(expected);
    });
});

describe('Select', () => {
    test('should select the property name without its trailing dollar', () => {
        createStore();
        class Counter {
            @Select() readonly count$: Observable<number>;
        }

        expect(values(new Counter().count$)).toEqual([ 1 ]);
    });

    test('should select a path and emit every change', () => {
        const store = createStore();
        class Counter {
            @Select([ 'count' ]) readonly value$: Observable<number>;
        }
        const received = values(new Counter().value$);
        store.dispatch({ type: 'INCREMENT' });

        expect(received).toEqual([ 1, 2 ]);
    });

    test('should skip a value the comparator calls equal', () => {
        const store = createStore();
        class Counter {
            @Select('count', () => true) readonly count$: Observable<number>;
        }
        const received = values(new Counter().count$);
        store.dispatch({ type: 'INCREMENT' });

        expect(received).toEqual([ 1 ]);
    });

    test('should return the same observable on every read of one instance', () => {
        createStore();
        class Counter {
            @Select() readonly count$: Observable<number>;
        }
        const counter = new Counter();

        expect(counter.count$).toBe(counter.count$);
        expect(new Counter().count$).not.toBe(counter.count$);
    });
});

describe('Select$', () => {
    test('should run the selection through the transformer with the instance', () => {
        const store = createStore();
        class Counter {
            @Select$('count', (count$: Observable<number>, scope: any) => count$.pipe(map((count) => count * scope.factor)))
            readonly tripled$: Observable<number>;

            factor = 3;
        }
        const received = values(new Counter().tripled$);
        store.dispatch({ type: 'INCREMENT' });

        expect(received).toEqual([ 3, 6 ]);
    });

    test('should apply the comparator after the transformer', () => {
        const store = createStore();
        class Counter {
            @Select$('count', (count$: Observable<number>) => count$.pipe(map(() => 'same')))
            readonly label$: Observable<string>;
        }
        const received = values(new Counter().label$);
        store.dispatch({ type: 'INCREMENT' });

        expect(received).toEqual([ 'same' ]);
    });
});

describe('SelectSignal', () => {
    test('should select the property name as it is', () => {
        const store = createStore();
        class Counter {
            @SelectSignal() readonly count: Signal<number>;
        }
        const counter = new Counter();
        store.dispatch({ type: 'INCREMENT' });

        expect(counter.count()).toBe(2);
    });

    test('should select with a function', () => {
        createStore();
        class Counter {
            @SelectSignal((state: StateInterface) => state.user.name) readonly name: Signal<string>;
        }

        expect(new Counter().name()).toBe('Bob');
    });
});
