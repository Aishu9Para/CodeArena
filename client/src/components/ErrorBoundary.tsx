import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props { children: React.ReactNode; fallback?: React.ReactNode }
interface State { error: Error | null; hasError: boolean }

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null, hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error, hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div style={{
        minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '2rem', textAlign: 'center',
      }}>
        <div className="animate-fade-in" style={{ maxWidth: 440 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20,
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
          }}>
            <AlertTriangle size={28} style={{ color: '#f87171' }} />
          </div>
          <h2 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1.25rem', marginBottom: 8 }}>
            Something went wrong
          </h2>
          <p style={{ color: '#64748B', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: 24 }}>
            {this.state.error?.message || 'An unexpected error occurred in this section.'}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={() => this.setState({ error: null, hasError: false })}
              className="btn-secondary"
              style={{ gap: 8 }}
            >
              <RefreshCw size={14} /> Try Again
            </button>
            <Link to="/" className="btn-primary" style={{ gap: 8 }}>
              <Home size={14} /> Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

// Lightweight functional wrapper for wrapping route sections
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ReactNode
) {
  const Wrapped = (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  );
  Wrapped.displayName = `withErrorBoundary(${Component.displayName ?? Component.name})`;
  return Wrapped;
}
