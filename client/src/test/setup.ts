class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

(globalThis as unknown as { ResizeObserver: typeof ResizeObserverMock }).ResizeObserver =
  ResizeObserverMock;

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

if (typeof globalThis.CSS === 'undefined') {
  (globalThis as unknown as { CSS: { supports: () => boolean } }).CSS = {
    supports: () => false,
  };
} else if (typeof globalThis.CSS.supports !== 'function') {
  globalThis.CSS.supports = () => false;
}
