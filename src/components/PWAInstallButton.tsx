import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Install MCU NEXUS App"
        className={`inline-flex items-center gap-1.5 rounded-lg text-[12px] font-semibold text-white transition-transform hover:scale-[1.02] whitespace-nowrap ${
          compact ? 'px-2.5 py-1.5' : 'px-3 py-1.5'
        }`}
        style={{ backgroundColor: 'var(--accent-primary)' }}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install MCU NEXUS on iOS"
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300/70 dark:border-white/15 px-2.5 py-1.5 text-[12px] font-medium text-zinc-800 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Install App</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install MCU NEXUS on iOS"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm liquid-glass rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                  Install MCU NEXUS on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close iOS Install Guide"
                  className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-zinc-700 dark:text-zinc-300 space-y-2 list-decimal pl-5">
                <li>Tap the Share icon in the Safari toolbar.</li>
                <li>Scroll down and tap &ldquo;Add to Home Screen&rdquo;.</li>
                <li>Confirm to run MCU NEXUS as a standalone app with offline archive access.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
