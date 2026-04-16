import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "An unexpected error occurred.";
      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error) errorMessage = parsed.error;
        }
      } catch (e) {
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
          <Card className="w-full max-w-md border-none shadow-2xl rounded-[24px] overflow-hidden">
            <CardHeader className="text-center bg-slate-50 border-b border-slate-100 pb-8 pt-8">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-red-50 rounded-full">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
              </div>
              <CardTitle className="text-primary-blue font-serif text-2xl">Something went wrong</CardTitle>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="p-4 bg-red-50/50 rounded-xl border border-red-100 text-sm text-red-800 font-mono break-all">
                {errorMessage}
              </div>
            </CardContent>
            <CardFooter className="pb-8">
              <Button onClick={() => window.location.href = '/'} className="w-full gap-2 rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold h-11">
                <RefreshCw className="w-4 h-4" />
                Return to Home
              </Button>
            </CardFooter>
          </Card>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

