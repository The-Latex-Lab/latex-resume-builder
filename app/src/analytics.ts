// SPDX-License-Identifier: AGPL-3.0-only
// Usage events: none in this copy. The functions stay so the editor's calls need no changes.

import type { EventParams } from './event-labels.ts';

export { cleanParams, compileErrorLabel, errorName, type EventParams, type EventValue } from './event-labels.ts';

export type ErrorKind = 'engine_start' | 'compile' | 'crash' | 'unreadable' | 'script' | 'preview' | 'unsupported' | 'load_failed';

export function track(_name: string, _params?: EventParams): void {}

export function trackOnce(_name: string, _params?: EventParams, _key?: string): void {}

export function trackError(_kind: ErrorKind, _detail?: string, _extra?: EventParams): void {}

export function flushEvents(): void {}
