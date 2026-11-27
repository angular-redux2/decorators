# Select decorators

The select decorators turn a property into a selection of the state: an observable for `@Select` and `@Select$`, and a
signal for `@SelectSignal`.

## Selectors

Every select decorator takes one of three selector forms:

| Form     | Example                                   | Reads                                                              |
|----------|-------------------------------------------|--------------------------------------------------------------------|
| Key      | `'counter'`                               | `state.counter`                                                    |
| Path     | `[ 'users', 'bob', 'name' ]`              | `state.users.bob.name`, or `undefined` at the first missing level  |
| Function | `(state: AppState) => state.items.length` | Whatever the function returns, type-checked                        |

Only a function selector type-checks the value against the state. Prefer it for new members.

## @Select

```ts
import type { Observable } from 'rxjs';
import { Select } from '@angular-redux2/decorators';

@Component({ template: '{{ count$ | async }} {{ name$ | async }}' })
export class Counter {
    @Select() readonly count$: Observable<number>;                               // selects 'count'
    @Select('counter') readonly counter$: Observable<number>;
    @Select([ 'user', 'name' ]) readonly name$: Observable<string>;
    @Select((state: AppState) => state.items.length) readonly size$: Observable<number>;
}
```

Without a selector, the property name becomes the key, with one trailing `$` removed, so `count$` selects `count`.

The observable comes from the store's `select$`. It emits the current value when you subscribe and then every change,
synchronously. A second argument sets the equality check:

```ts
@Select('items', (previous, next) => previous.length === next.length)
readonly items$: Observable<Array<Item>>;
```

## @Select$

`@Select$` pipes the selection through a transformer, for values that need an RxJS operator rather than a mapping:

```ts
import { debounceTime, map } from 'rxjs';
import { Select$, type TransformerType } from '@angular-redux2/decorators';

const debounceAndTriple: TransformerType<number, number> = (count$) => count$.pipe(
    debounceTime(300),
    map((count) => count * 3)
);

export class Counter {
    @Select$('count', debounceAndTriple) readonly tripled$: Observable<number>;
}
```

The transformer receives the decorated instance as its second argument, so it can read other members. The selector is
required here. The optional third argument is an equality check applied after the transformer.

## @SelectSignal

`@SelectSignal` returns a signal, so a template reads it without the `async` pipe:

```ts
import type { Signal } from '@angular/core';
import { SelectSignal } from '@angular-redux2/decorators';

@Component({ template: '{{ count() }} / {{ name() }}' })
export class Counter {
    @SelectSignal() readonly count: Signal<number>;                    // selects 'count'
    @SelectSignal([ 'user', 'name' ]) readonly name: Signal<string>;
}
```

Without a selector, the property name is the key as it is. The signal is a `computed` over the store's state.

::: tip 🪜 One step from injectSelect
`@SelectSignal` reads the same way as `injectSelect`, so it is a good halfway point. The final step replaces the
decorator with `readonly count = injectSelect((state: AppState) => state.count)`.
:::

## How it reads

The first read of a decorated property builds its selection and stores it on the instance as a plain property. Every
later read is an ordinary property read, so a template that reads the property on every change detection pass pays
for the decorator once. Each instance gets its own selection.

The selection comes from the [sub-store](/decorators/substore) of the instance when one applies, and from the root
store otherwise.

## See also

- [@Dispatch](/decorators/dispatch)
- [@Substore](/decorators/substore)
- [Selectors in the store docs](https://angular-redux2.github.io/store/v6.0.x/store/selectors)
