import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { showInstallAction, canNativeInstall, isIOS, promptInstall } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (!showInstallAction) return null;

  const handleClick = async () => {
    if (canNativeInstall) {
      await promptInstall();
    } else if (isIOS) {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-bold text-cyan-400 transition hover:bg-cyan-500/25"
        title="Instalar PharmaSim como aplicativo"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Instalar App</span>
      </button>

      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--cyan-accent)]">
                Instalar no iPhone / iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-[var(--text-muted)]">
              Adicione o PharmaSim à tela de início do iOS para acesso rápido em tela cheia e suporte offline:
            </p>
            <ol className="space-y-3 text-xs text-[var(--text-primary)]">
              <li className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-surface-2)] p-2.5">
                <Share className="h-4 w-4 shrink-0 text-[var(--cyan-accent)]" />
                <span>
                  1. Toque no ícone <strong>Compartilhar</strong> na barra do Safari.
                </span>
              </li>
              <li className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-surface-2)] p-2.5">
                <PlusSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  2. Role e toque em <strong>Adicionar à Tela de Início</strong>.
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-4 w-full rounded-xl bg-[var(--cyan-accent)] py-2.5 text-xs font-bold text-[#06111C]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
