import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed?.error) {
        readable = `Database access error (${parsed.operationType ?? 'operation'} on ${parsed.path ?? 'record'}): ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Vidya Prime ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh vp-canvas-bg flex items-center justify-center p-4 sm:p-6">
          <div className="vp-card max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FB7185] to-rose-600 text-white grid place-items-center shrink-0 shadow-md shadow-rose-500/25">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Something went wrong
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Vidya Prime caught a runtime or permission error
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-900/50 text-xs text-rose-800 dark:text-rose-200 break-words leading-relaxed">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl vp-btn-primary text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reload Vidya Prime</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
