import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Portal ErrorBoundary caught error:', error, info.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      let friendlyText =
        'Sayfa yüklenirken geçici bir sorun oluştu. Sayfayı yenileyerek devam edebilirsiniz.';
      if (this.state.errorMessage.includes('permission-denied') || this.state.errorMessage.includes('insufficient permissions')) {
        friendlyText =
          'Bu işlem için öğretmen yetkisi gerekiyor. Yalnızca Elif Ayas hesabı düzenleme yapabilir.';
      }

      return (
        <div className="min-h-dvh bg-[#FBF9F5] text-[#1C1917] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6E0D5] rounded-xl p-8 text-center">
            <div className="w-12 h-12 mx-auto mb-5 rounded-full bg-[#F3EFE8] flex items-center justify-center text-[#9A6B26]">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="font-editorial text-2xl font-semibold text-[#1C1917] mb-2">
              Kudüs Ben'im Portalı
            </h1>
            <p className="text-sm text-[#57534E] leading-relaxed mb-6">{friendlyText}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B4965] text-white text-sm font-medium hover:bg-[#13364B] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
