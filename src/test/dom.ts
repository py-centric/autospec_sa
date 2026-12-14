// DOM bootstrap for component tests.
//
// happy-dom is registered lazily and only by files that need a document, so the
// existing pure-function suites stay on plain node:test semantics.
//
// Note: do not register this globally through bunfig.toml. Doing so replaces the
// global scope before node:test loads and every existing suite fails to run.

import { GlobalRegistrator } from '@happy-dom/global-registrator';

let registered = false;

export function ensureDom(): void {
  if (registered) return;

  if (typeof globalThis.window === 'undefined') {
    GlobalRegistrator.register({ url: 'https://localhost/' });
  }

  // happy-dom does not implement every browser observer API that React
  // components in this project rely on. Provide inert stand-ins.
  const scope = globalThis as unknown as Record<string, unknown>;

  if (typeof scope.matchMedia !== 'function') {
    scope.matchMedia = (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    });
  }

  if (typeof scope.ResizeObserver !== 'function') {
    scope.ResizeObserver = class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
  }

  if (typeof scope.IntersectionObserver !== 'function') {
    scope.IntersectionObserver = class {
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds: number[] = [];
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): unknown[] {
        return [];
      }
    };
  }

  if (typeof scope.scrollTo !== 'function') {
    scope.scrollTo = () => undefined;
  }

  registered = true;
}
