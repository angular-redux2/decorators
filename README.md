# angular-redux2/decorators

[![Documentation](https://img.shields.io/badge/Documentation-764abc?logo=angular&logoColor=f5f5f5)](https://angular-redux2.github.io/decorators/)
[![npm version](https://img.shields.io/npm/v/@angular-redux2/decorators.svg)](https://www.npmjs.com/package/@angular-redux2/decorators)
[![downloads](https://img.shields.io/npm/dm/@angular-redux2/decorators?label=npm%20downloads)](https://www.npmjs.com/package/@angular-redux2/decorators)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL_2.0-brightgreen.svg)](https://opensource.org/licenses/MPL-2.0)
[![CI](https://github.com/angular-redux2/decorators/actions/workflows/ci.yml/badge.svg)](https://github.com/angular-redux2/decorators/actions/workflows/ci.yml)
[![Discord](https://img.shields.io/discord/1050521693795405874?logo=Discord&label=Discord)](https://discord.com/invite/7BnsAqst6W)
[![Ask DeepWiki](https://img.shields.io/badge/Ask-DeepWiki-blue)](https://deepwiki.com/angular-redux2/decorators)

`@angular-redux2/decorators` brings the 5.x `@Select`, `@Select$`, `@SelectSignal`, `@Dispatch`, and `@Substore`
decorators back on top of the [`@angular-redux2/store`](https://github.com/angular-redux2/store) 6 signal store.
Decorated components keep working after the upgrade, and you move them to the signal APIs one at a time.

## Key Features

- **Change one import**: swap `@angular-redux2/store` for `@angular-redux2/decorators` in the import, and a 5.x
  component compiles and runs on version 6.
- **Side by side with signals**: a decorated member and an `injectSelect` selection share one store, so both styles
  can live in one application, or in one component.
- **Free after the first read**: a decorated property builds its selection once and then becomes a plain property,
  so a template that reads it on every change detection pass pays for the decorator once.
- **No global store**: `provideNgReduxDecorators()` hands the store of the application to the decorators and takes
  it back when the application is destroyed, so one test never reads the store of another.
- **Sub-stores that follow the path**: `@Substore` creates one sub-store per instance whose path follows `basePath()`,
  and releases it in `ngOnDestroy`.
- **Testing mocks**: add the provider after `provideMockNgRedux`, and the decorators read the mock.

## Installation

```bash
npm install @angular-redux2/decorators
```

Requires `@angular-redux2/store` 6, Angular 20 or newer, RxJS 7.5 or newer, and Redux 5.

The decorators define getters on the class prototype, so they need this in `tsconfig.json`:

```json
{
    "compilerOptions": {
        "experimentalDecorators": true,
        "useDefineForClassFields": false
    }
}
```

Without `"useDefineForClassFields": false`, the class field hides the getter, and every decorated property silently
reads `undefined`.

## Usage

### Providing the store

```ts
import { provideNgRedux } from '@angular-redux2/store';
import { provideNgReduxDecorators } from '@angular-redux2/decorators';
import { type ApplicationConfig, isDevMode } from '@angular/core';

export const appConfig: ApplicationConfig = {
    providers: [
        provideNgRedux({ reducer: rootReducer, devTools: isDevMode() }),
        provideNgReduxDecorators()
    ]
};
```

### Reading and writing state

```ts
import type { Observable } from 'rxjs';
import type { Signal } from '@angular/core';

import { Component } from '@angular/core';
import { Dispatch, Select, SelectSignal } from '@angular-redux2/decorators';

@Component({
    selector: 'app-counter',
    template: '<button (click)="increment()">{{ count$ | async }} / {{ name() }}</button>'
})
export class CounterComponent {
    @Select('counter') readonly count$: Observable<number>;
    @SelectSignal([ 'user', 'name' ]) readonly name: Signal<string>;

    @Dispatch
    increment() {
        return { type: 'INCREMENT' };
    }
}
```

### Working on one branch

```ts
import { Dispatch, Select, Substore } from '@angular-redux2/decorators';

@Component({ template: '{{ loc$ | async }}' })
@Substore(userReducer)
export class UserComponent {
    @Input() userId: string;
    @Select('loc') readonly loc$: Observable<number>;

    basePath = () => this.userId ? [ 'users', this.userId ] : null;

    @Dispatch
    addCode(lines: number) {
        return { type: 'ADD_LOC', payload: lines };
    }
}
```

| Decorator       | Does                                                                |
|-----------------|---------------------------------------------------------------------|
| `@Select`       | An observable of a key, a path, or a function of the state          |
| `@Select$`      | A selection piped through an RxJS transformer                       |
| `@SelectSignal` | A signal of a key, a path, or a function of the state               |
| `@Dispatch`     | Dispatches the return value of a method, unless it returns `false`  |
| `@Substore`     | Scopes the members of a class to a sub-store at `basePath()`        |

## Migrating off the decorators

This package is a bridge. Write new components with `injectSelect`, `injectSubstore`, and `inject(NgRedux)`, and once
the last decorated component is migrated, remove the package, the provider, and `"useDefineForClassFields": false`.

See [Migrating from 5.x](https://angular-redux2.github.io/store/v6.0.x/migration/decorators) for why the decorators
left the core and a side-by-side guide for each one.

## Documentation

Full guides and the complete API reference live at
**[angular-redux2.github.io/decorators](https://angular-redux2.github.io/decorators/)**.

## Contributing

Contributions are welcome!\
Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## Links

[Documentation](https://angular-redux2.github.io/decorators/),
[GitHub Repository](https://github.com/angular-redux2/decorators),
[Issue Tracker](https://github.com/angular-redux2/decorators/issues),
[npm Package](https://www.npmjs.com/package/@angular-redux2/decorators)

## License

This project is licensed under the Mozilla Public License 2.0 - see the [LICENSE](LICENSE) file for details.
