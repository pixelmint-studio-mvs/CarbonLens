import { Component, type ReactNode, type ErrorInfo } from 'react';
import { Button } from '@/components/ui/Button';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex flex-col items-center justify-center gap-4 p-12 text-center bg-cl-surface border border-cl-danger/30 rounded-[2px]">
          <div className="flex items-center justify-center size-14 rounded-[2px] border border-cl-danger/30 bg-cl-danger-soft">
            <AlertTriangle className="size-7 text-cl-danger" />
          </div>
          <h2 className="text-lg font-bold text-cl-text">Something went wrong</h2>
          <p className="text-xs text-cl-text-secondary max-w-md">
            We encountered an unexpected error. Please try again or contact support if the problem persists.
          </p>
          <Button variant="secondary" size="sm" onClick={this.handleRetry}>
            Try Again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export { ErrorBoundary };
