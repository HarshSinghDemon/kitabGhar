import { Component } from 'react';

/**
 * Top-level React ErrorBoundary catching unexpected runtime UI exceptions
 * so users receive a recoverable reload action instead of a blank screen.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('UI ErrorBoundary caught:', error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-paper p-6 text-ink">
          <div className="max-w-md rounded-2xl border border-paper-border bg-surface p-8 text-center shadow-sm">
            <h1 className="font-editorial text-2xl font-medium">Something went wrong</h1>
            <p className="mt-2 text-sm text-ink-muted">
              {this.state.errorMessage}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="rounded-full border border-paper-border px-4 py-2 text-sm font-medium hover:bg-paper-subtle"
              >
                Go Home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
