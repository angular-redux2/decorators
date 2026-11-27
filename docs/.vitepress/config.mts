/**
 * Imports
 */

import { defineVersionedConfig } from '@viteplus/versions';

/**
 * Doc config
 */

export default defineVersionedConfig({
    title: 'angular-redux2/decorators',
    base: '/decorators/',
    description: 'The 5.x @Select, @Dispatch, and @Substore decorators on top of the @angular-redux2/store 6 signal store',
    head: [
        [ 'link', { rel: 'icon', type: 'image/png', href: '/decorators/logo.png' }],
        [ 'meta', { name: 'theme-color', content: '#764abc' }]
    ],
    versionsConfig: {
        current: 'v1.0.x',
        versionSwitcher: false
    },
    themeConfig: {
        logo: '/logo.png',

        search: {
            provider: 'local'
        },

        nav: [
            { text: 'Home', link: '/' },
            { text: 'Guide', link: '/guide' },
            {
                text: 'Decorators',
                items: [
                    { text: '@Select', link: '/decorators/select' },
                    { text: '@Dispatch', link: '/decorators/dispatch' },
                    { text: '@Substore', link: '/decorators/substore' }
                ]
            },
            { text: 'Store docs', link: 'https://angular-redux2.github.io/store/', skipVersioning: true }
        ],

        sidebar: [
            { text: 'Getting Started', link: '/guide' },
            { text: 'Release Notes', link: '/release' },
            {
                text: 'Decorators',
                collapsed: false,
                items: [
                    { text: '@Select', link: '/decorators/select' },
                    { text: '@Dispatch', link: '/decorators/dispatch' },
                    { text: '@Substore', link: '/decorators/substore' }
                ]
            }
        ],

        socialLinks: [
            { icon: 'github', link: 'https://github.com/angular-redux2/decorators' },
            { icon: 'npm', link: 'https://www.npmjs.com/package/@angular-redux2/decorators' },
            { icon: 'discord', link: 'https://discord.com/invite/7BnsAqst6W' }
        ],

        docFooter: {
            prev: true,
            next: true
        },
        footer: {
            message: 'Released under the Mozilla Public License 2.0',
            copyright: `Copyright © ${ new Date().getFullYear() } @angular-redux2/decorators Contributors`
        }
    }
});
