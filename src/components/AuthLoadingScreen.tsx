import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { BRAND_NAME } from '@/data/content';
import logo from '../assets/logo.png';

interface AuthLoadingScreenProps {
  connectionError?: string | null;
  onRetry?: () => void;
}

export default function AuthLoadingScreen({
  connectionError,
  onRetry,
}: AuthLoadingScreenProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-white p-1.5 ring-1 ring-black/10 shadow-sm">
        <img
          src={logo}
          alt={`${BRAND_NAME} logo`}
          className="h-full w-full rounded-full object-contain"
        />
      </div>

      <p className="mt-5 font-display text-xl font-bold tracking-tightest text-ink">
        {BRAND_NAME}
      </p>

      {connectionError ? (
        <div className="mt-6 max-w-sm rounded-3xl border border-black/5 bg-white/80 p-6 shadow-sm backdrop-blur-sm">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
            <WifiOff className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-ink">
            Connection Issue
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {connectionError}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-tan"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
              Retry Connection
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 flex items-center gap-2.5 text-sm text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin text-tan" strokeWidth={2} />
          <span>Verifying your session…</span>
        </div>
      )}
    </div>
  );
}
