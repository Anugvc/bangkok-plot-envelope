import { Component, type ReactNode } from 'react';

export function FullScreenMessage({ title, children, testId }: { title: string; children: ReactNode; testId?: string }) {
  return (
    <div className="flex h-full items-center justify-center bg-neutral-50 p-6" data-testid={testId}>
      <div className="max-w-md space-y-3 rounded-lg border border-neutral-200 bg-white p-5 text-sm leading-relaxed text-neutral-700 shadow">
        <h1 className="text-base font-semibold text-neutral-900">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function NoWebGL({ detail }: { detail?: string }) {
  return (
    <FullScreenMessage title="This tool needs 3D graphics (WebGL 2)" testId="no-webgl">
      <p>Your browser could not start WebGL 2, which the 3D map uses. It works in current Chrome, Edge, Firefox and Safari (15 or later) on most laptops.</p>
      <p>Try turning on hardware acceleration in the browser settings, updating the browser, or opening the link in another browser.</p>
      {detail && <p className="text-xs text-neutral-500">Detail: {detail}</p>}
    </FullScreenMessage>
  );
}

/** Shows a reload prompt instead of a blank page if rendering fails. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error(error);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <FullScreenMessage title="Something went wrong" testId="app-error">
        <p>The tool hit an unexpected error. Reloading usually fixes it; your plot is not saved, so pick a preset or draw it again.</p>
        <p className="text-xs text-neutral-500">Detail: {this.state.error.message}</p>
        <button className="rounded bg-neutral-900 px-3 py-1.5 text-white" onClick={() => location.reload()}>Reload</button>
      </FullScreenMessage>
    );
  }
}
