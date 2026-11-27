/*
 * Public API Surface of @angular-redux2/decorators
 */

// Providers
export { provideNgReduxDecorators } from './providers/decorators.provider';

// Decorators
export { Dispatch } from './decorators/dispatch.decorator';
export { Substore } from './decorators/substore.decorator';
export { Select, Select$, SelectSignal } from './decorators/select.decorator';

// Interfaces
export type * from './interfaces/decorators.interface';
