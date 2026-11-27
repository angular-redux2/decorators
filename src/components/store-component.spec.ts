/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { UnknownAction } from 'redux';
import type { StoreInterface } from '@angular-redux2/store';

/**
 * Imports
 */

import { NgRedux } from '@angular-redux2/store';
import { defineLazy, REDUCER, rootStore, setRootStore, storeOf, SUBSTORE } from './store.component';

/**
 * Tests
 */

interface StateInterface {
    users: Record<string, { loc: number }>;
}

function locReducer(state = { loc: 0 }, action: UnknownAction): { loc: number } {
    return action.type === 'ADD_LOC' ? { loc: state.loc + 1 } : state;
}

function createStore(): StoreInterface<StateInterface> {
    return <StoreInterface<StateInterface>> <unknown> new NgRedux<StateInterface>({
        reducer: (state = { users: { bob: { loc: 1 }, alice: { loc: 2 } } }) => state
    });
}

class User {
    static [REDUCER] = locReducer;
    userId?: string;

    basePath(): Array<string> | undefined {
        return this.userId ? [ 'users', this.userId ] : undefined;
    }
}

describe('setRootStore', () => {
    test('should make the store the root store', () => {
        const store = createStore();
        setRootStore(store);

        expect(rootStore()).toBe(store);
    });

    test('should clear only the store it set', () => {
        const release = setRootStore(createStore());
        const newer = createStore();
        setRootStore(newer);
        release();

        expect(rootStore()).toBe(newer);
    });

    test('should clear the store while it is still current', () => {
        setRootStore(createStore())();

        expect(() => rootStore()).toThrow('provideNgReduxDecorators');
    });
});

describe('storeOf', () => {
    let store: StoreInterface<StateInterface>;

    beforeEach(() => {
        store = createStore();
        setRootStore(store);
    });

    test('should return the root store for a class without a reducer', () => {
        expect(storeOf({})).toBe(store);
    });

    test('should return the root store while the base path is empty', () => {
        const user = new User();

        expect(storeOf(user)).toBe(store);
        expect((<any> user)[SUBSTORE]).toBeUndefined();
    });

    test('should create one substore at the base path', () => {
        const user = new User();
        user.userId = 'bob';
        const substore = storeOf(user);

        expect(substore.getState()).toEqual({ loc: 1 });
        expect(storeOf(user)).toBe(substore);
    });

    test('should follow a change of the base path', () => {
        const user = new User();
        user.userId = 'bob';
        const substore = storeOf(user);
        user.userId = 'alice';

        expect(substore.getState()).toEqual({ loc: 2 });
    });

    test('should keep the last path when the base path turns empty', () => {
        const user = new User();
        user.userId = 'bob';
        const substore = storeOf(user);
        user.userId = undefined;
        substore.dispatch({ type: 'ADD_LOC' });

        expect(store.getState().users['bob']).toEqual({ loc: 2 });
    });
});

describe('defineLazy', () => {
    test('should create the value once per instance', () => {
        class Target {}
        const create = xJet.fn((instance: object) => ({ instance }));
        defineLazy(Target.prototype, 'value', create);
        const first = new Target();
        const second = new Target();

        expect((<any> first).value).toBe((<any> first).value);
        expect((<any> second).value.instance).toBe(second);
        expect(create).toHaveBeenCalledTimes(2);
    });

    test('should replace the getter with an own property', () => {
        class Target {}
        defineLazy(Target.prototype, 'value', () => 1);
        const target = <any> new Target();
        void target.value;

        expect(Object.getOwnPropertyDescriptor(target, 'value')).toEqual(expect.objectContaining({ value: 1 }));
    });
});
