# @Substore

`@Substore` scopes the `@Select`, `@Select$`, `@SelectSignal`, and `@Dispatch` members of a class to a sub-store, a
store rooted at a path of the state with its own reducer.

```ts
import type { Observable } from 'rxjs';
import { Dispatch, Select, Substore } from '@angular-redux2/decorators';

@Component({ template: '{{ loc$ | async }}' })
@Substore(userReducer)
export class User {
    @Input() userId: string;
    @Select('loc') readonly loc$: Observable<number>;

    basePath = () => this.userId ? [ 'users', this.userId ] : null;

    @Dispatch
    addCode(lines: number) {
        return { type: 'ADD_LOC', payload: lines };
    }
}
```

`loc$` reads `state.users[userId].loc`, and `addCode` runs `userReducer` on `state.users[userId]` only.

## basePath

The class declares `basePath`, which returns the path of its state in the root state.

- While `basePath()` returns nothing, the members use the root store, as in 5.x.
- The first member that reads the store after `basePath()` returns a path creates the sub-store.
- `basePath` runs with the instance as `this`, so it may be a method or an arrow function field.

## When the path changes

Each instance has one sub-store, and its path calls `basePath()` again, so a new path needs no new sub-store.

- A dispatch always uses the current path.
- A selection moves to the new path at the next state change. When `basePath()` reads a signal, such as a signal
  input, it moves at once:

  ```ts
  readonly userId = input.required<string>();

  basePath = () => [ 'users', this.userId() ];
  ```

- When `basePath()` turns falsy again, the sub-store keeps the last path it had.

::: info 🆚 5.x
In 5.x a selection stayed on the path of its first read. Here it follows the path.
:::

## Cleanup

`@Substore` wraps `ngOnDestroy` to destroy the sub-store, which releases its reducer when no other instance uses it.
Your own `ngOnDestroy` still runs. A subclass that overrides `ngOnDestroy` must call `super.ngOnDestroy()`.

## Migrating to signals

```ts
@Component({ template: '{{ loc() }}' })
export class User {
    readonly userId = input.required<string>();

    private readonly user = injectSubstore(() => [ 'users', this.userId() ], userReducer);
    readonly loc = this.user.select((user) => user.loc);

    addCode(lines: number): void {
        this.user.dispatch({ type: 'ADD_LOC', payload: lines });
    }
}
```

## See also

- [@Select](/decorators/select)
- [@Dispatch](/decorators/dispatch)
- [Sub-stores in the store docs](https://angular-redux2.github.io/store/v6.0.x/store/sub-store)
