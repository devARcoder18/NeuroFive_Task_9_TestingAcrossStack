import "@testing-library/jest-dom";

// jsdom doesn't implement ResizeObserver, but Recharts' <ResponsiveContainer>
// relies on it to measure its parent. Stub it out so chart components can
// mount in tests without crashing.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserverStub;

