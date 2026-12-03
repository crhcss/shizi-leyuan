import { Component, type ErrorInfo, type ReactNode } from "react";
import { SITE } from "../content/lessons";

interface BoundaryProps {
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("识字乐园界面出错", error, info);
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="app-shell">
        <h1>{SITE.name}</h1>
        <p className="prompt">{SITE.errorText}</p>
        <button type="button" className="primary-button" onClick={() => window.location.reload()}>
          {SITE.reloadLabel}
        </button>
      </main>
    );
  }
}
