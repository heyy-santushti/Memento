import React from "react";

export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("UI error", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="state" role="alert">
        <h2>Something went wrong</h2>
        <p className="hint">{String(this.state.error.message || this.state.error)}</p>
        <button className="button" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    );
  }
}
