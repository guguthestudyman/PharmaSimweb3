import React, { useMemo, useRef, useState } from 'react';
import {
  Accessibility,
  ClipboardCheck,
  FlaskConical,
  Home as HomeIcon,
  Mic,
  Microscope,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Table2,
  X,
} from 'lucide-react';
import { usePharma } from '../context/PharmaContext';
import {
  TARGET_CELL_TYPES,
  VIRTUAL_ORGAN_MAP,
  VIRTUAL_ORGANS,
  resolveCellType,
  resolveOrgan,
  type VirtualOrganId,
} from '../types/pharma';
import { cleanSpokenDrugQuery, startPortugueseVoiceRecognition } from '../utils/voiceHelper';

const ENDOCRINE_EXOCRINE_ORGANS: VirtualOrganId[] = [
  'HIPOTALAMO_HIPOFISE',
  'TIREOIDE',
  'GLANDULAS_EXOCRINAS',
  'TIMO',
  'BACO',
  'SUPRARRENAIS',
  'PANCREAS_TECIDO',
  'GONADAS_REPRODUTOR',
];

export const HomeScreen: React.FC = () => {
  const {
    allDrugs,
    selectedDrug,
    selectDrug,
    selectOrgan,
    setActiveTab,
    setSearchQuery,
    openAiDialog,
    openAiDialogAndSynthesize,
    openAuthModal,
    openStudyDrawer,
    authUser,
    favoritesCount,
    notesCount,
    completedCaseIds,
    aiStudyDecks,
    showToast,
  } = usePharma();

  const [quickQuery, setQuickQuery] = useState('');
  const [listeningMode, setListeningMode] = useState<'SEARCH' | 'ADD_AI' | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const featuredDrugs = useMemo(
    () => allDrugs.filter((d) => d.isFeaturedDocDrug).slice(0, 3),
    [allDrugs]
  );

  const handleVoiceTrigger = (mode: 'SEARCH' | 'ADD_AI') => {
    if (listeningMode) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setListeningMode(null);
      return;
    }

    setListeningMode(mode);
    stopVoiceRef.current = startPortugueseVoiceRecognition(
      (cleaned) => {
        const finalQuery = cleanSpokenDrugQuery(cleaned) || cleaned;
        setQuickQuery(finalQuery);
        if (!finalQuery) return;

        if (mode === 'SEARCH') {
          const exact = allDrugs.find(
            (d) =>
              d.name.toLowerCase() === finalQuery.toLowerCase() ||
              d.drugBankId.toLowerCase() === finalQuery.toLowerCase()
          );
          if (exact) {
            showToast(`Abrindo ${exact.name} no Atlas PK`);
            selectDrug(exact);
            setActiveTab('simulator');
          } else {
            setSearchQuery(finalQuery);
            setActiveTab('table');
          }
        } else {
          showToast(`Buscando "${finalQuery}" no DrugBank + Gemini...`);
          openAiDialogAndSynthesize(finalQuery);
        }
      },
      (err) => showToast(err),
      () => {
        setListeningMode(null);
        stopVoiceRef.current = null;
      }
    );
  };

  const handleOrganShortcut = (organId: VirtualOrganId) => {
    const match = allDrugs.find((d) => resolveOrgan(d).id === organId);
    if (match) {
      selectDrug(match);
    } else {
      selectOrgan(organId);
    }
    setActiveTab('simulator');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-3 pb-24 md:pb-6">
      {/* Hero Banner Card */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#060D1A] shadow-lg">
        <img
          src="/assets/img_home_hero_1796398257813.jpg"
          alt="Atlas anatômico e farmacologia molecular PharmaSim"
          className="h-56 w-full object-cover opacity-80 sm:h-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060D1A]/40 via-[#060D1A]/80 to-[#060D1A]/95" />
        <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-2.5 py-1 text-xs font-bold text-white">
              {allDrugs.length} Fármacos
            </span>
            <span className="rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-white">
              {VIRTUAL_ORGANS.length} Órgãos
            </span>
            <span className="rounded-lg border border-amber-400/60 bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-white">
              {TARGET_CELL_TYPES.length} Células
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              PharmaSim • Atlas Endócrino, Exócrino & Molecular
            </h1>
            <p className="line-clamp-2 max-w-3xl text-xs text-slate-200/90 sm:text-sm">
              Explore farmacocinética em {VIRTUAL_ORGANS.length} órgãos (tireoide, baço, timo,
              suprarrenais, hipófise e gônadas) e {TARGET_CELL_TYPES.length} alvos celulares
              animados.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveTab('simulator')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#06101C] shadow transition hover:brightness-110"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Abrir Atlas PK</span>
              </button>
              {selectedDrug && (
                <span className="text-xs font-semibold text-emerald-400">
                  Ativo: {selectedDrug.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Study & Cloud Account Quick Bar */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => openStudyDrawer('cases')}
          className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left transition hover:border-emerald-400"
        >
          <ClipboardCheck className="h-4 w-4 shrink-0 text-emerald-500" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[var(--text-primary)]">Casos Clínicos</p>
            <p className="font-mono-code text-[11px] tabular-nums text-[var(--text-muted)]">
              {completedCaseIds.length}/6 concluídos
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openStudyDrawer('quiz')}
          className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left transition hover:border-purple-400"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-purple-400" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[var(--text-primary)]">Questões IA</p>
            <p className="font-mono-code text-[11px] tabular-nums text-[var(--text-muted)]">
              {aiStudyDecks.length > 0
                ? `${aiStudyDecks.length} ${aiStudyDecks.length === 1 ? 'bloco' : 'blocos'} IA`
                : 'Sob demanda'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openStudyDrawer('notes')}
          className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left transition hover:border-amber-400"
        >
          <Star className="h-4 w-4 shrink-0 text-amber-500" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[var(--text-primary)]">Fav. & Notas</p>
            <p className="font-mono-code text-[11px] tabular-nums text-[var(--text-muted)]">
              {favoritesCount} fav · {notesCount} notas
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={openAuthModal}
          className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-left transition hover:border-[var(--cyan-accent)]"
        >
          <ShieldCheck
            className={`h-4 w-4 shrink-0 ${
              authUser?.emailVerified ? 'text-emerald-500' : 'text-[var(--cyan-accent)]'
            }`}
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[var(--text-primary)]">
              {authUser ? 'Conta & Segurança' : 'Entrar na Nuvem'}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {authUser?.emailVerified ? 'Sincronização ativa' : 'Salvar na conta'}
            </p>
          </div>
        </button>
      </div>

      {/* Quick Search & Voice Control Hub */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-4">
        <div className="space-y-3">
          <h2 className="font-display text-sm font-bold text-[var(--cyan-accent)]">
            Busca & Adição por Voz (DrugBank + Gemini)
          </h2>

          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && quickQuery.trim()) {
                  setSearchQuery(cleanSpokenDrugQuery(quickQuery) || quickQuery.trim());
                  setActiveTab('table');
                }
              }}
              placeholder="Diga ou digite um fármaco (ex: Levotiroxina, Semaglutida)..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--cyan-accent)] focus:outline-none"
            />
            {quickQuery && (
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                className="absolute right-2.5 rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]"
                aria-label="Limpar texto"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                if (quickQuery.trim()) {
                  setSearchQuery(cleanSpokenDrugQuery(quickQuery) || quickQuery.trim());
                  setActiveTab('table');
                } else {
                  handleVoiceTrigger('SEARCH');
                }
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)]"
            >
              <Mic
                className={`h-4 w-4 ${
                  listeningMode === 'SEARCH' ? 'text-red-400' : 'text-[var(--cyan-accent)]'
                }`}
              />
              <span>{quickQuery.trim() ? 'Buscar Catálogo' : 'Pesquisar por Voz'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (quickQuery.trim()) {
                  openAiDialogAndSynthesize(cleanSpokenDrugQuery(quickQuery) || quickQuery.trim());
                } else {
                  handleVoiceTrigger('ADD_AI');
                }
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 text-xs font-bold text-[#061510] transition hover:bg-emerald-400"
            >
              <Mic className="h-4 w-4" />
              <span>{quickQuery.trim() ? '+ Adicionar IA' : 'Adicionar por Voz'}</span>
            </button>
          </div>

          {listeningMode && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/15 px-3 py-2 text-xs font-medium text-red-400">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
              <span>
                Ouvindo em Português... Diga o nome do fármaco (toque novamente para parar).
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Featured 3 Reference Drugs */}
      {featuredDrugs.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Fármacos de Referência (Início Rápido)
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {featuredDrugs.map((drug) => (
              <button
                key={drug.id}
                type="button"
                onClick={() => {
                  selectDrug(drug);
                  setActiveTab('simulator');
                }}
                className="flex flex-col items-start gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-left transition hover:border-[var(--cyan-accent)]"
              >
                <span className="font-display text-sm font-bold text-[var(--cyan-accent)]">
                  {drug.name}
                </span>
                <span className="font-mono-code text-[11px] font-semibold text-amber-400">
                  {drug.drugBankId}
                </span>
                <span className="line-clamp-2 text-xs text-[var(--text-muted)]">
                  {resolveOrgan(drug).displayName} • {resolveCellType(drug).displayName}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Quick Endocrine / Exocrine / Lymphoid Organ Shortcuts */}
      <section className="space-y-2">
        <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Órgãos Endócrinos, Exócrinos & Linfoides no Atlas
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {ENDOCRINE_EXOCRINE_ORGANS.map((organId) => {
            const meta = VIRTUAL_ORGAN_MAP[organId];
            return (
              <button
                key={organId}
                type="button"
                onClick={() => handleOrganShortcut(organId)}
                className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)] hover:text-[var(--cyan-accent)]"
              >
                {meta.displayName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Simulator Modules 2x2 Grid */}
      <section className="space-y-2">
        <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Módulos do Simulador
        </h2>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <ModuleCard
            title="Corpo PK"
            subtitle={`${VIRTUAL_ORGANS.length} órgãos anatômicos & Cp(t)`}
            accent="text-[var(--cyan-accent)] border-cyan-500/35"
            icon={<Accessibility className="h-5 w-5 text-[var(--cyan-accent)]" />}
            onClick={() => setActiveTab('simulator')}
          />
          <ModuleCard
            title={`${TARGET_CELL_TYPES.length} Células-Alvo`}
            subtitle="Mecanismos & desfecho imune"
            accent="text-emerald-400 border-emerald-500/35"
            icon={<Microscope className="h-5 w-5 text-emerald-400" />}
            onClick={() => setActiveTab('cells')}
          />
          <ModuleCard
            title="Hepatócito CYP"
            subtitle="Fase I, Fase II & depuração"
            accent="text-amber-400 border-amber-500/35"
            icon={<FlaskConical className="h-5 w-5 text-amber-400" />}
            onClick={() => setActiveTab('hepatocyte')}
          />
          <ModuleCard
            title="Tabela & IA"
            subtitle={`${allDrugs.length} fichas + DrugBank IA`}
            accent="text-purple-400 border-purple-500/35"
            icon={<Table2 className="h-5 w-5 text-purple-400" />}
            onClick={() => setActiveTab('table')}
          />
        </div>
      </section>

      <button
        type="button"
        onClick={() => openAiDialog()}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--cyan-accent)] transition hover:border-[var(--cyan-accent)] hover:bg-[var(--bg-surface-2)]"
      >
        <Sparkles className="h-4 w-4" />
        <span>Adicionar Fármaco (DrugBank + IA)</span>
      </button>

      {/* Keep HomeIcon imported cleanly */}
      <span className="hidden" aria-hidden="true">
        <HomeIcon />
      </span>
    </div>
  );
};

interface ModuleCardProps {
  title: string;
  subtitle: string;
  accent: string;
  icon: React.ReactNode;
  onClick: () => void;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ title, subtitle, accent, icon, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex flex-col items-start gap-1.5 rounded-2xl border bg-[var(--bg-surface)] p-3.5 text-left transition hover:brightness-110 ${accent}`}
  >
    {icon}
    <span className="font-display text-sm font-bold text-[var(--text-primary)]">{title}</span>
    <span className="line-clamp-2 text-xs text-[var(--text-muted)]">{subtitle}</span>
  </button>
);
