/**
 * Type-only imports erased during TypeScript compilation.
 */

import type { UnknownAction } from 'redux';
import type { Signal } from '@angular/core';

/**
 * Imports
 */

import { Dispatch } from './dispatch.decorator';
import { Substore } from './substore.decorator';
import { NgRedux } from '@angular-redux2/store';
import { SelectSignal } from './select.decorator';
import { REDUCER, setRootStore, SUBSTORE } from '../components/store.component';

/**
 * Tests
 */

interface StateInterface {
    users: Record<string, { loc: number }>;
}

function locReducer(state = { loc: 0 }, action: UnknownAction): { loc: number } {
    return action.type === 'ADD_LOC' ? { loc: state.loc + 1 } : state;
}

function createStore(): NgRedux<StateInterface> {
    const store = new NgRedux<StateInterface>({
        reducer: (state = { users: { bob: { loc: 1 }, alice: { loc: 5 } } }) => state
    });
    setRootStore(<any> store);

    return store;
}

@Substore(locReducer)
class User {
    @SelectSignal('loc') readonly loc: Signal<number>;

    userId?: string;
    destroyed = false;

    @Dispatch
    addCode(): UnknownAction {
        return { type: 'ADD_LOC' };
    }

    basePath(): Array<string> | undefined {
        return this.userId ? [ 'users', this.userId ] : undefined;
    }

    ngOnDestroy(): void {
        this.destroyed = true;
    }
}

describe('Substore', () => {
    test('should store the reducer on the class', () => {
        expect((<any> User)[REDUCER]).toBe(locReducer);
    });

    test('should scope selections and dispatches to the base path', () => {
        const store = createStore();
        const user = new User();
        user.userId = 'bob';
        user.addCode();

        expect(user.loc()).toBe(2);
        expect(store.state().users['alice']).toEqual({ loc: 5 });
    });

    test('should move to a new base path at the next state change', () => {
        const store = createStore();
        const user = new User();
        user.userId = 'bob';
        void user.loc();
        user.userId = 'alice';
        user.addCode();

        expect(user.loc()).toBe(6);
        expect(store.state().users['bob']).toEqual({ loc: 1 });
    });

    test('should destroy the substore before the original ngOnDestroy', () => {
        createStore();
        const user = new User();
        user.userId = 'bob';
        user.addCode();
        const destroy = xJet.spyOn((<any> user)[SUBSTORE], 'destroy');
        user.ngOnDestroy();

        expect(destroy).toHaveBeenCalled();
        expect(user.destroyed).toBe(true);
    });

    test('should add ngOnDestroy to a class without one', () => {
        @Substore(locReducer)
        class Plain {}

        expect(() => (<any> new Plain()).ngOnDestroy()).not.toThrow();
    });
});
