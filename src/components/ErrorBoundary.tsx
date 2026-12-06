import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Erro inesperado ao renderizar o PharmaSim.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('PharmaSim ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendly = this.state.message;
    try {
      const parsed = JSON.parse(this.state.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed?.operationType && parsed?.error) {
        friendly = `Falha de permissão/conexão (${parsed.operationType}${
          parsed.path ? ` em ${parsed.path}` : ''
        }): ${parsed.error}`;
      }
    } catch {
      // plain string error
    }

    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-void)] p-6 text-[var(--text-primary)]">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
          <div className="flex items-center gap-3 text-red-500">
            <AlertTriangle className="h-6 w-6 shrink-0" />
            <h1 className="font-display text-lg font-bold">Algo interrompeu a simulação</h1>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">{friendly}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--cyan-accent)] px-4 py-2.5 text-xs font-bold text-[#06111C] transition hover:brightness-110"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Recarregar Aplicação</span>
          </button>
        </div>
      </div>
    );
  }
}
