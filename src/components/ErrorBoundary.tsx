import { Component, type PropsWithChildren } from "react";

export default class ErrorBoundary extends Component<
  PropsWithChildren,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <main className="empty">
        <p>
          L'application a rencontré une erreur. Vos parties sont conservées.
        </p>
        <button
          className="primary"
          onClick={() => {
            location.hash = "/";
            location.reload();
          }}
        >
          Recharger
        </button>
      </main>
    );
  }
}
