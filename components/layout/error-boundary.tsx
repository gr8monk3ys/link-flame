'use client';

import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { StatusPage } from '@/components/layout/status-page';
import { Button } from '@/components/ui/button';
import { logger } from '@/lib/logger';

// Function to report errors to a monitoring service
const reportError = (error: Error, errorInfo: ErrorInfo) => {
  // Report to centralized logging service
  logger.error('React error boundary caught error', error, {
    componentStack: errorInfo.componentStack
  });
};

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  compact?: boolean; // For smaller error UI in non-critical components
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundaryClass extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error to an error reporting service
    reportError(error, errorInfo);
    this.setState({ errorInfo });
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Compact fallback UI for non-critical components
      if (this.props.compact) {
        return (
          <div className="border-2 border-destructive p-5" role="alert">
            <p className="font-bold">This part of the page did not load.</p>
            <p className="mt-1! text-muted-foreground">The rest of the page still works.</p>
            <Button variant="outline" className="mt-4" onClick={this.handleReset}>
              Try again
            </Button>
          </div>
        );
      }

      // Default fallback UI. It can replace the whole layout, header included,
      // so it brings its own page margins.
      return (
        <div className="container px-4 pt-8 sm:px-6 lg:px-8">
          <StatusPage title="Something went wrong" tone="red">
            <p className="mt-4 max-w-lg text-lg text-muted-foreground">
              This page broke on our side. Try again, or reload it.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={this.handleReset}>Try again</Button>
              <Button size="lg" variant="outline" onClick={this.handleReload}>
                Reload the page
              </Button>
              {/* A plain link on purpose: a full document load is what clears a crashed tree. */}
              <a href="/" className="link tap px-2 font-bold">Go to the home page</a>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mt-8 max-w-2xl overflow-auto bg-muted p-4 text-sm">
                <p className="font-mono font-bold">{this.state.error.toString()}</p>
                {this.state.errorInfo && (
                  <pre className="mt-2">{this.state.errorInfo.componentStack}</pre>
                )}
              </div>
            )}
          </StatusPage>
        </div>
      );
    }

    // If there's no error, render children normally
    return this.props.children;
  }
}

// Global error logging is attached once per page, however many ErrorBoundary
// instances are mounted (the root layout, checkout and the cart each render
// one). Previously every instance added its own window listeners, so one error
// was logged up to five times (react-best-practices 4.1).
let globalListenerUsers = 0;
let detachGlobalListeners: (() => void) | null = null;

function attachGlobalErrorLogging(): () => void {
  const isBrowserExtensionError = (filename?: string) => {
    if (!filename) return false;
    return (
      filename.startsWith('chrome-extension://') ||
      filename.startsWith('moz-extension://') ||
      filename.startsWith('safari-extension://')
    );
  };

  // Log global errors for monitoring, but do not render a full-page fallback.
  // Global errors can originate from browser extensions or unrelated scripts and
  // should not take down the whole React tree.
  const errorHandler = (event: ErrorEvent) => {
    if (isBrowserExtensionError(event.filename)) return;

    logger.error('Global uncaught error', event.error ?? event.message, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
    // Do not call preventDefault() so Next.js/devtools can surface the error.
  };

  const rejectionHandler = (event: PromiseRejectionEvent) => {
    logger.error('Unhandled promise rejection', event.reason);
  };

  window.addEventListener('error', errorHandler);
  window.addEventListener('unhandledrejection', rejectionHandler);

  return () => {
    window.removeEventListener('error', errorHandler);
    window.removeEventListener('unhandledrejection', rejectionHandler);
  };
}

// Functional component wrapper for global error handling
const ErrorBoundary = (props: Props) => {
  useEffect(() => {
    globalListenerUsers += 1;
    if (globalListenerUsers === 1) {
      detachGlobalListeners = attachGlobalErrorLogging();
    }
    return () => {
      globalListenerUsers -= 1;
      if (globalListenerUsers === 0) {
        detachGlobalListeners?.();
        detachGlobalListeners = null;
      }
    };
  }, []);

  return <ErrorBoundaryClass {...props} />;
};

export default ErrorBoundary;
