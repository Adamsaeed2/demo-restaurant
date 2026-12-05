import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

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

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected application error',
    };
  }

  override componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen bg-[#F6F0E5] text-[#20201E] flex items-center justify-center p-6"
          dir="rtl"
        >
          <div className="max-w-md w-full bg-white rounded-2xl border border-[#20201E]/15 p-8 text-center space-y-5 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-[#A52D25]/10 text-[#A52D25] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-xl font-bold">
                حدث خطأ غير متوقع
              </h1>
              <p className="text-sm text-[#77736D] leading-relaxed">
                نعتذر عن هذا الخلل المؤقت. يرجى تحديث الصفحة للمتابعة.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2.5 bg-[#20201E] text-[#D5A451] font-display text-sm font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>تحديث الصفحة</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
