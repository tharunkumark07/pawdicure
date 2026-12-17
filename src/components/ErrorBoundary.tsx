import { Component, ReactNode, ErrorInfo } from 'react';
import { PawLogo } from './PawLogo';
import { RefreshCw, RotateCcw, AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
  isRateLimit: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
    isRateLimit: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    const rawMsg = error?.message || String(error || 'Unexpected error');
    const lower = rawMsg.toLowerCase();
    const isRateLimit =
      lower.includes('rate exceeded') ||
      lower.includes('429') ||
      lower.includes('too many requests') ||
      lower.includes('resource_exhausted') ||
      lower.includes('quota');

    return {
      hasError: true,
      errorMessage: rawMsg,
      isRateLimit,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[PAWdiCURE ErrorBoundary]', error, errorInfo);
  }

  public render(): ReactNode {
    if (!this.state.hasError) {
      return (this as any).props.children;
    }

    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[var(--background)] text-[var(--text)] p-4">
        <div className="w-full max-w-md rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[var(--primary-light)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center mx-auto shadow-xs">
            {this.state.isRateLimit ? (
              <AlertTriangle className="w-8 h-8" />
            ) : (
              <PawLogo className="w-10 h-10" />
            )}
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-bold text-2xl text-[var(--text)]">
              {this.state.isRateLimit ? 'Taking a Short Breather' : 'Something Paused Unexpectedly'}
            </h1>
            <p className="font-sans text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              {this.state.isRateLimit
                ? 'Too many requests happened in a short burst. Wait a few seconds and tap Try Again to continue.'
                : 'PAWdiCURE ran into a temporary snag while loading this screen. Your pet care progress is safe.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                (this as any).setState({ hasError: false, errorMessage: '', isRateLimit: false });
              }}
              className="flex-1 py-3 px-4 rounded-2xl bg-[var(--primary)] text-white font-heading font-semibold text-sm shadow-md hover:brightness-105 active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem('pawdicure_just_logged_out');
                } catch {}
                window.location.reload();
              }}
              className="flex-1 py-3 px-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] font-heading font-semibold text-sm hover:bg-[var(--primary-light)] active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload App</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
