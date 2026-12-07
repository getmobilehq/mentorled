'use client';

import React, { Component, ReactNode } from 'react';
import { Button, EmptyState } from '@/components/mentorled';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="app-card app-fade" role="alert">
          <EmptyState icon="alert" title="This page could not load" action={<Button iconLeft="repeat" onClick={() => window.location.reload()}>Reload Page</Button>}>
            Something went wrong while showing this page. Reload to try again; your data is unaffected.
          </EmptyState>
          {this.state.error && (
            <details className="px-6 pb-6 text-sm text-gray-500">
              <summary className="cursor-pointer">Error details</summary>
              <pre className="mt-2 overflow-auto rounded-md bg-sunken p-3 font-mono text-xs text-red-600">{this.state.error.toString()}</pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
