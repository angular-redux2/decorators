/**
 * Imports
 */

import { Dispatch } from './dispatch.decorator';
import { NgRedux } from '@angular-redux2/store';
import { setRootStore } from '../components/store.component';

/**
 * Tests
 */

function createStore(): NgRedux<{ count: number }> {
    const store = new NgRedux<{ count: number }>({
        reducer: (state = { count: 0 }, action: { type: string }) => action.type === 'INCREMENT' ? { count: state.count + 1 } : state
    });
    setRootStore(<any> store);

    return store;
}

describe('Dispatch', () => {
    test('should dispatch the result of a method and return it', () => {
        const store = createStore();
        class Counter {
            @Dispatch
            increment() {
                return { type: 'INCREMENT' };
            }
        }

        expect(new Counter().increment()).toEqual({ type: 'INCREMENT' });
        expect(store.state().count).toBe(1);
    });

    test('should skip a result of false', () => {
        const store = createStore();
        class Counter {
            @Dispatch
            maybe(): { type: string } | false {
                return false;
            }
        }
        new Counter().maybe();

        expect(store.state().count).toBe(0);
    });

    test('should pass the arguments and the instance to the method', () => {
        createStore();
        class Counter {
            type = 'INCREMENT';
            @Dispatch
            build(payload: number) {
                return { type: this.type, payload };
            }
        }

        expect(new Counter().build(2)).toEqual({ type: 'INCREMENT', payload: 2 });
    });

    test('should wrap the arrow function field of each instance', () => {
        const store = createStore();
        class Counter {
            constructor(readonly by: number) {}

            @Dispatch add = () => ({ type: 'INCREMENT', by: this.by });
        }
        const one = new Counter(1);
        const two = new Counter(2);

        expect(one.add()).toEqual({ type: 'INCREMENT', by: 1 });
        expect(two.add()).toEqual({ type: 'INCREMENT', by: 2 });
        expect(store.state().count).toBe(2);
    });
});
