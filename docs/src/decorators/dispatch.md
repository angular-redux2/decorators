# @Dispatch

`@Dispatch` dispatches the return value of a method to the store.

```ts
import { Dispatch } from '@angular-redux2/decorators';

export class Counter {
    @Dispatch
    increment(by: number) {
        return { type: 'INCREMENT', payload: by };
    }

    @Dispatch
    reset = () => ({ type: 'RESET' });
}

counter.increment(2); // dispatches { type: 'INCREMENT', payload: 2 }
counter.reset();      // dispatches { type: 'RESET' }
```

## Behavior

- Every call runs the method and dispatches its result. The call returns the result either way.
- A result of exactly `false` skips the dispatch, so a method can decide not to act:

  ```ts
  @Dispatch
  save() {
      return this.form.valid ? { type: 'SAVE', payload: this.form.value } : false;
  }
  ```

- The method keeps its `this` and its arguments.
- On an arrow function field, each instance wraps its own function.
- The action goes to the [sub-store](/decorators/substore) of the instance when one applies, and to the root store
  otherwise. The store is looked up on every call, so a sub-store that appears later still receives the action.

::: warning ⚠️ Return an action
Redux throws for a result that is not a plain action, such as `undefined` from a method that returns nothing.
:::

## Migrating to signals

```ts
export class Counter {
    private readonly store = inject(NgRedux);

    increment(by: number): void {
        this.store.dispatch({ type: 'INCREMENT', payload: by });
    }
}
```

## See also

- [@Select](/decorators/select)
- [@Substore](/decorators/substore)
