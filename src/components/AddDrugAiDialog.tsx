import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mic,
  Sparkles,
  X,
} from 'lucide-react';
import { MAX_CUSTOM_DRUGS, usePharma } from '../context/PharmaContext';
import { resolveCellSteps, resolveCellType } from '../types/pharma';
import { cleanSpokenDrugQuery, startPortugueseVoiceRecognition } from '../utils/voiceHelper';

const SUGGESTED_DRUGBANK_QUERIES = [
  'Bedaquilina (DB08903)',
  'Linezolida (DB00601)',
  'Vancomicina (DB00512)',
  'Rivaroxabana (DB06228)',
  'Voriconazol (DB00582)',
];

export const AddDrugAiDialog: React.FC = () => {
  const {
    showAiDialog,
    aiPrefillQuery,
    aiUiState,
    closeAiDialog,
    addDrugWithAi,
    customDrugsCount,
    setActiveTab,
  } = usePharma();

  const [query, setQuery] = useState(aiPrefillQuery);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (aiPrefillQuery) {
      setQuery(aiPrefillQuery);
    }
  }, [aiPrefillQuery]);

  useEffect(() => {
    if (!showAiDialog) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setIsListening(false);
      setVoiceError(null);
    }
  }, [showAiDialog]);

  if (!showAiDialog) return null;

  const isLoading =
    aiUiState.status === 'LOOKING_UP_DRUGBANK' || aiUiState.status === 'STREAMING_AI';

  const handleToggleVoice = () => {
    if (isListening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setIsListening(false);
      return;
    }
    setVoiceError(null);
    setIsListening(true);
    stopVoiceRef.current = startPortugueseVoiceRecognition(
      (cleaned) => {
        setQuery(cleanSpokenDrugQuery(cleaned) || cleaned);
      },
      (err) => {
        setVoiceError(err);
      },
      () => {
        setIsListening(false);
        stopVoiceRef.current = null;
      }
    );
  };

  const drugBankSearchUrl = query.trim()
    ? `https://go.drugbank.com/unearth/q?query=${encodeURIComponent(query.trim())}`
    : 'https://go.drugbank.com';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--cyan-accent)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
              Adicionar via DrugBank + IA
            </h2>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={closeAiDialog}
            className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-2)] disabled:opacity-40"
            aria-label="Fechar diálogo"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <img
            src="/assets/img_pharma_banner.jpg"
            alt="Ilustração molecular farmacológica"
            className="h-24 w-full rounded-xl object-cover"
          />

          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Consulta ao DrugBank + PubChem integrada ao Gemini para preencher PK, PD, metabolismo
            hepático e gerar uma <strong>simulação molecular exclusiva</strong> em Células Alvo
            (moldada ao alvo e cofator próprios do fármaco). Capacidade:{' '}
            <span className="font-mono-code font-semibold text-[var(--cyan-accent)]">
              {customDrugsCount}/{MAX_CUSTOM_DRUGS}
            </span>{' '}
            fármacos personalizados.
          </p>

          {/* Input with Clear + Voice Mic */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--text-muted)]">
              Nome do fármaco ou código DrugBank
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={query}
                disabled={isLoading}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVoiceError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim() && !isLoading) {
                    void addDrugWithAi(query);
                  }
                }}
                placeholder="Ex: Bedaquilina, Semaglutida, DB08903..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] py-2.5 pl-3.5 pr-20 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--cyan-accent)] focus:outline-none disabled:opacity-60"
              />
              <div className="absolute right-1.5 flex items-center gap-1">
                {query && !isLoading && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]"
                    aria-label="Limpar campo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleToggleVoice}
                  className={`rounded-lg p-1.5 transition ${
                    isListening
                      ? 'bg-red-500/20 text-red-400'
                      : 'text-[var(--cyan-accent)] hover:bg-[var(--bg-surface-2)]'
                  }`}
                  title="Ditar nome do fármaco por voz"
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isListening && (
              <p className="text-xs font-medium text-red-400">
                Ouvindo em Português... Diga o nome do fármaco.
              </p>
            )}
            {voiceError && <p className="text-xs text-red-400">{voiceError}</p>}
          </div>

          {/* Suggested Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {SUGGESTED_DRUGBANK_QUERIES.map((s) => (
              <button
                key={s}
                type="button"
                disabled={isLoading}
                onClick={() => setQuery(s)}
                className="shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)] disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>

          <a
            href={drugBankSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--cyan-accent)] transition hover:bg-[var(--bg-surface-2)]"
          >
            <span>Abrir ficha no go.drugbank.com</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {aiUiState.status === 'LOOKING_UP_DRUGBANK' && (
            <div className="flex items-center gap-3 rounded-xl bg-[var(--bg-surface-2)] p-3">
              <Loader2 className="h-5 w-5 shrink-0 animate-spin text-amber-400" />
              <span className="text-xs font-semibold text-amber-400">
                Etapa 1/2: Consultando DrugBank e PubChem para "{aiUiState.query}"...
              </span>
            </div>
          )}

          {aiUiState.status === 'STREAMING_AI' && (
            <div className="flex items-center gap-3 rounded-xl bg-[var(--bg-surface-2)] p-3">
              <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[var(--cyan-accent)]" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[var(--cyan-accent)]">
                  {aiUiState.bytesReceived > 0
                    ? `Etapa 2/2: Estruturando PK/PD e simulação molecular exclusiva (${aiUiState.bytesReceived} bytes)...`
                    : 'Etapa 2/2: Estruturando via Gemini AI...'}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">{aiUiState.sourceBadge}</p>
              </div>
            </div>
          )}

          {aiUiState.status === 'SUCCESS' && (
            <div className="space-y-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <span className="text-xs font-bold text-emerald-400">
                  {aiUiState.drug.name} ({aiUiState.drug.drugBankId}) adicionado!
                </span>
              </div>
              <p className="text-[11px] font-semibold text-[var(--cyan-accent)]">
                {aiUiState.drug.molecularFormula ? `${aiUiState.drug.molecularFormula} · ` : ''}
                Célula: {resolveCellType(aiUiState.drug).displayName}
                {aiUiState.drug.customSimulation
                  ? ` · Simulação Exclusiva (${aiUiState.drug.customSimulation.cofactorLabel})`
                  : ''}
              </p>
              <div className="space-y-1 text-xs text-[var(--text-primary)]">
                {resolveCellSteps(aiUiState.drug).map((step, i) => (
                  <p key={i}>• {step}</p>
                ))}
              </div>
            </div>
          )}

          {aiUiState.status === 'ERROR' && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/15 p-3 text-xs text-red-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{aiUiState.message}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] px-5 py-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={closeAiDialog}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-2)] disabled:opacity-40"
          >
            Fechar
          </button>
          {aiUiState.status === 'SUCCESS' ? (
            <button
              type="button"
              onClick={() => {
                closeAiDialog();
                setActiveTab('cells');
              }}
              className="rounded-xl bg-[var(--cyan-accent)] px-4 py-2 text-xs font-bold text-[#06111C]"
            >
              Ver Célula Alvo
            </button>
          ) : (
            <button
              type="button"
              disabled={!query.trim() || isLoading}
              onClick={() => void addDrugWithAi(query)}
              className="rounded-xl bg-[var(--cyan-accent)] px-4 py-2 text-xs font-bold text-[#06111C] transition hover:brightness-110 disabled:opacity-40"
            >
              Extrair via DrugBank + IA
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
