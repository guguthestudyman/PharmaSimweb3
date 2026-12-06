import React, { useMemo, useRef, useState } from 'react';
import { BookOpen, Mic, PlayCircle, Search, Sparkles, Star, Trash2, X } from 'lucide-react';
import { usePharma } from '../context/PharmaContext';
import {
  ANTIMICROBIAL_SUBTYPES,
  THERAPEUTIC_AREAS,
  resolveArea,
  resolveCellType,
  resolveOrgan,
  resolveSubtype,
  type AntimicrobialSubtypeId,
} from '../types/pharma';
import { cleanSpokenDrugQuery, startPortugueseVoiceRecognition } from '../utils/voiceHelper';

const ANTIMICROBIAL_FILTER_ITEMS: AntimicrobialSubtypeId[] = [
  'ANTIBIOTICO',
  'ANTIFUNGICO',
  'ANTIVIRAL',
  'ANTIPARASITARIO',
];

export const ComparativeTableScreen: React.FC = () => {
  const {
    filteredDrugs,
    selectedDrug,
    searchQuery,
    areaFilter,
    antimicrobialFilter,
    setSearchQuery,
    setAreaFilter,
    setAntimicrobialFilter,
    selectDrug,
    setActiveTab,
    deleteCustomDrug,
    openAiDialog,
    openAiDialogAndSynthesize,
    favoritesMap,
    favoritesCount,
    toggleFavorite,
    openStudyDrawer,
    showToast,
  } = usePharma();

  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [listening, setListening] = useState(false);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const displayedDrugs = useMemo(() => {
    if (!favoritesOnly) return filteredDrugs;
    return filteredDrugs.filter((d) => Boolean(favoritesMap[d.id]));
  }, [filteredDrugs, favoritesOnly, favoritesMap]);

  const handleVoiceSearch = () => {
    if (listening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setListening(false);
      return;
    }
    setListening(true);
    stopVoiceRef.current = startPortugueseVoiceRecognition(
      (cleaned) => {
        const val = cleanSpokenDrugQuery(cleaned) || cleaned;
        if (val) setSearchQuery(val);
      },
      (err) => showToast(err),
      () => {
        setListening(false);
        stopVoiceRef.current = null;
      }
    );
  };

  return (
    <div className="mx-auto flex h-full max-w-7xl flex-col gap-2.5 px-4 py-3 pb-24 md:pb-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
            Tabela Comparativa Farmacoterapêutica
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            <span className="font-mono-code tabular-nums">{displayedDrugs.length}</span> fármacos exibidos · Toque para simular no Corpo PK
          </p>
        </div>
        <button
          type="button"
          onClick={() => openAiDialog()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-[var(--cyan-accent)] transition hover:bg-cyan-500/25"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>+ Adicionar IA</span>
        </button>
      </div>

      {/* Search Bar with Voice */}
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar ou falar fármaco, classe, DrugBank ID, alvo ou CYP..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-20 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--cyan-accent)] focus:outline-none sm:text-sm"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]"
              aria-label="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleVoiceSearch}
            className={`rounded-lg p-1.5 transition ${
              listening
                ? 'bg-red-500/20 text-red-400'
                : 'text-[var(--cyan-accent)] hover:bg-[var(--bg-surface-2)]'
            }`}
            title="Pesquisar fármaco por voz"
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Therapeutic Area Filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        <button
          type="button"
          onClick={() => {
            setFavoritesOnly(false);
            setAreaFilter(null);
            setAntimicrobialFilter(null);
          }}
          className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
            !favoritesOnly && areaFilter === null && antimicrobialFilter === null
              ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          Todos
        </button>
        <button
          type="button"
          onClick={() => setFavoritesOnly((prev) => !prev)}
          className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
            favoritesOnly
              ? 'border-amber-400 bg-amber-500/20 text-amber-500'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          <Star className={`h-3 w-3 ${favoritesOnly ? 'fill-current' : ''}`} />
          <span>Favoritos ({favoritesCount})</span>
        </button>
        {THERAPEUTIC_AREAS.map((area) => (
          <button
            key={area.id}
            type="button"
            onClick={() => setAreaFilter(areaFilter === area.id ? null : area.id)}
            className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
              areaFilter === area.id
                ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {area.shortLabel}
          </button>
        ))}
      </div>

      {/* 4-Way Antimicrobial Subdivision */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <span className="shrink-0 text-xs font-bold text-emerald-400">Antimicrobianos:</span>
        {ANTIMICROBIAL_FILTER_ITEMS.map((subId) => {
          const meta = ANTIMICROBIAL_SUBTYPES.find((s) => s.id === subId);
          return (
            <button
              key={subId}
              type="button"
              onClick={() =>
                setAntimicrobialFilter(antimicrobialFilter === subId ? null : subId)
              }
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                antimicrobialFilter === subId
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-400'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
              }`}
            >
              {meta?.displayName}
            </button>
          );
        })}
      </div>

      {/* Scrollable Table */}
      <div className="min-h-[340px] flex-1 overflow-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {displayedDrugs.length === 0 ? (
          <div className="flex h-full flex-col items-start justify-center gap-3 p-6">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {searchQuery.trim()
                ? `Nenhum fármaco encontrado para "${searchQuery.trim()}".`
                : 'Nenhum fármaco corresponde aos filtros atuais.'}
            </p>
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => openAiDialogAndSynthesize(searchQuery.trim())}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--cyan-accent)] px-4 py-2 text-xs font-bold text-[#07111C]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Adicionar "{searchQuery.trim()}" via DrugBank + IA</span>
              </button>
            )}
          </div>
        ) : (
          <table className="w-full min-w-[1160px] border-collapse text-left">
            <thead className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
              <tr>
                <th className="w-[170px] px-3 py-2.5 text-xs font-bold text-[var(--cyan-accent)]">
                  Fármaco / DB
                </th>
                <th className="w-[180px] px-3 py-2.5 text-xs font-bold text-[var(--cyan-accent)]">
                  Classe / Subtipo
                </th>
                <th className="w-[150px] px-3 py-2.5 text-xs font-bold text-[var(--cyan-accent)]">
                  Órgão & Célula-Alvo
                </th>
                <th className="w-[175px] px-3 py-2.5 text-xs font-bold text-[var(--cyan-accent)]">
                  PK (Via / F / Tmax / t½)
                </th>
                <th className="w-[240px] px-3 py-2.5 text-xs font-bold text-[var(--cyan-accent)]">
                  Alvo & Mecanismo
                </th>
                <th className="w-[220px] px-3 py-2.5 text-xs font-bold text-[var(--cyan-accent)]">
                  Hepatócito (Fase I / II / CYP)
                </th>
                <th className="w-[140px] px-3 py-2.5 text-xs font-bold text-[var(--cyan-accent)]">
                  Excreção & Ação
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]/60">
              {displayedDrugs.map((drug) => {
                const isSelected = drug.id === selectedDrug?.id;
                const isFav = Boolean(favoritesMap[drug.id]);
                const sub = resolveSubtype(drug);
                const subLabel = sub.id !== 'NONE' ? sub.displayName : resolveArea(drug).shortLabel;
                const organLabel = resolveOrgan(drug).displayName;
                const cellLabel = resolveCellType(drug).displayName;

                return (
                  <tr
                    key={drug.id}
                    onClick={() => {
                      selectDrug(drug);
                      setActiveTab('simulator');
                    }}
                    className={`cursor-pointer transition hover:bg-cyan-500/10 ${
                      isSelected ? 'bg-cyan-500/15' : ''
                    }`}
                  >
                    <td className="px-3 py-2.5 align-top">
                      <p
                        className={`text-xs font-bold ${
                          drug.isFeaturedDocDrug
                            ? 'text-[var(--cyan-accent)]'
                            : drug.isAiGenerated || drug.isManualCustom
                              ? 'text-purple-400'
                              : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {drug.name}
                      </p>
                      <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
                        {drug.drugBankId}
                        {drug.isFeaturedDocDrug ? ' · DOC' : ''}
                        {drug.isAiGenerated ? ' · IA' : ''}
                        {drug.isManualCustom ? ' · Manual' : ''}
                      </p>
                    </td>

                    <td className="px-3 py-2.5 align-top">
                      <p className="line-clamp-2 text-xs text-[var(--text-primary)]">
                        {drug.drugClass}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-400">{subLabel}</p>
                    </td>

                    <td className="px-3 py-2.5 align-top">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">{organLabel}</p>
                      <p className="text-[11px] font-semibold text-[var(--cyan-accent)]">
                        {cellLabel}
                      </p>
                    </td>

                    <td className="px-3 py-2.5 align-top">
                      <p className="text-[11px] text-[var(--text-primary)]">
                        {drug.route} • F: {drug.bioavailabilityPercent}%
                      </p>
                      <p className="font-mono-code text-[11px] text-amber-400">
                        Tmax {drug.tmaxHours}h • t½ {drug.halfLifeHours}h • Vd{' '}
                        {Math.round(drug.vdLiters)}L
                      </p>
                    </td>

                    <td className="px-3 py-2.5 align-top">
                      <p className="truncate text-[11px] font-bold text-emerald-400">
                        {drug.molecularTarget}
                      </p>
                      <p className="line-clamp-2 text-xs text-[var(--text-primary)]">
                        {drug.mechanismOfAction}
                      </p>
                    </td>

                    <td className="px-3 py-2.5 align-top">
                      <p className="truncate text-[11px] font-bold text-amber-400">
                        {drug.cypRole}
                      </p>
                      <p className="line-clamp-2 text-xs text-[var(--text-primary)]">
                        {drug.phase1Pathway} | {drug.phase2Pathway}
                      </p>
                    </td>

                    <td className="px-3 py-2.5 align-top">
                      <div className="flex items-center justify-between gap-1">
                        <span className="line-clamp-2 text-[11px] text-[var(--text-muted)]">
                          {drug.biliaryRenalSplit}
                        </span>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void toggleFavorite(drug);
                            }}
                            className={`rounded-lg p-1 ${
                              isFav
                                ? 'text-amber-500 hover:bg-amber-500/20'
                                : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]'
                            }`}
                            title={isFav ? 'Remover favorito' : 'Favoritar'}
                          >
                            <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              selectDrug(drug);
                              openStudyDrawer('notes');
                            }}
                            className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--cyan-accent)]"
                            title={`Anotações de ${drug.name}`}
                          >
                            <BookOpen className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              selectDrug(drug);
                              setActiveTab('simulator');
                            }}
                            className="rounded-lg p-1 text-[var(--cyan-accent)] hover:bg-cyan-500/20"
                            title={`Simular ${drug.name}`}
                          >
                            <PlayCircle className="h-4 w-4" />
                          </button>
                          {(drug.isAiGenerated || drug.isManualCustom) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteCustomDrug(drug);
                              }}
                              className="rounded-lg p-1 text-red-400 hover:bg-red-500/20"
                              title={`Remover ${drug.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
