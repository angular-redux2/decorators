---
layout: home
title: 'angular-redux2/decorators'
titleTemplate: 'The 5.x decorators for the version 6 store'
hero:
  name: '@angular-redux2/decorators'
  text: 'Keep your decorators, migrate at your pace'
  tagline: The 5.x @Select, @Dispatch, and @Substore decorators on top of the @angular-redux2/store 6 signal store, so decorated components keep working while you move them to signals one at a time.
  actions:
    - theme: brand
      text: Get Started
      link: ./guide
    - theme: alt
      text: Store docs
      link: https://angular-redux2.github.io/store/
    - theme: alt
      text: GitHub
      link: https://github.com/angular-redux2/decorators
  image:
    src: /logo.png
    alt: 'angular-redux2 logo'
features:
  - title: Change one import
    icon: 🔁
    details: 'Swap `@angular-redux2/store` for `@angular-redux2/decorators` in the import, and a 5.x component compiles and runs on version 6.'
  - title: Side by side with signals
    icon: 🤝
    details: 'A decorated component and an `injectSelect` component share one store, so you migrate one component at a time.'
  - title: Free after the first read
    icon: ⚡
    details: 'A decorated property builds its selection once and then becomes a plain property, so a template read on every change detection pass costs nothing extra.'
  - title: Sub-stores that follow the path
    icon: 🌿
    details: '`@Substore` creates one sub-store per instance whose path follows `basePath()`, and releases it in `ngOnDestroy`.'
---
