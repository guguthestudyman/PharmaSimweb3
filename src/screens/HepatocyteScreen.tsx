import React, { useState } from 'react';
import { BookOpen, Star } from 'lucide-react';
import {
  HEPATOCYTE_ZONES,
  HepatocyteCanvas,
  type CypModulatorMode,
} from '../components/canvas/HepatocyteCanvas';
import { usePharma } from '../context/PharmaContext';
import type { HepatocyteZoneId } from '../types/pharma';

export const HepatocyteScreen: React.FC = () => {
  const { selectedDrug, isDarkTheme, favoritesMap, toggleFavorite, openStudyDrawer } = usePharma();
  const [selectedZone, setSelectedZone] = useState<HepatocyteZoneId>('PHASE1');
  const [cypModulatorMode, setCypModulatorMode] = useState<CypModulatorMode>('NORMAL');

  if (!selectedDrug) return null;

  const activeZoneMeta =
    HEPATOCYTE_ZONES.find((z) => z.id === selectedZone) ?? HEPATOCYTE_ZONES[1];

  return (
    <div className="mx-auto max-w-6xl space-y-3 px-4 py-3 pb-24 md:pb-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="font-display text-lg font-bold text-amber-500 sm:text-xl">
            Hepatócito Bioquímico — {selectedDrug.name}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Toque nas estações metabólicas do diagrama para inspecionar reações bioquímicas de Fase I,
            Fase II e excreção.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void toggleFavorite(selectedDrug)}
            className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold transition ${
              favoritesMap[selectedDrug.id]
                ? 'border-amber-400 bg-amber-500/20 text-amber-500'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${favoritesMap[selectedDrug.id] ? 'fill-current' : ''}`}
            />
            <span>{favoritesMap[selectedDrug.id] ? 'Favorito' : 'Favoritar'}</span>
          </button>
          <button
            type="button"
            onClick={() => openStudyDrawer('notes')}
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold text-[var(--cyan-accent)]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Notas</span>
          </button>
        </div>
      </div>

      {/* Modulator Simulator Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCypModulatorMode('NORMAL')}
          className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            cypModulatorMode === 'NORMAL'
              ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          Estado Basal
        </button>
        <button
          type="button"
          onClick={() => setCypModulatorMode('INHIBITOR')}
          className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            cypModulatorMode === 'INHIBITOR'
              ? 'border-red-400 bg-red-500/20 text-red-400'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          + Inibidor CYP (Claritromicina / Cetoconazol)
        </button>
        <button
          type="button"
          onClick={() => setCypModulatorMode('INDUCER')}
          className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            cypModulatorMode === 'INDUCER'
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-400'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          + Indutor CYP (Rifampicina / Carbamazepina)
        </button>
      </div>

      {/* Responsive Split */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left: Hepatocyte Canvas & Zones */}
        <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 lg:col-span-6">
          <div className="h-[260px] w-full overflow-hidden rounded-xl bg-[var(--bg-void)] sm:h-[280px]">
            <HepatocyteCanvas
              drug={selectedDrug}
              selectedZone={selectedZone}
              cypModulatorMode={cypModulatorMode}
              isDark={isDarkTheme}
              onZoneSelected={setSelectedZone}
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {HEPATOCYTE_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZone(z.id)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  z.id === selectedZone
                    ? 'border-amber-400 bg-amber-500/20 text-amber-400'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                }`}
              >
                {z.title}
              </button>
            ))}
          </div>

          {cypModulatorMode !== 'NORMAL' && (
            <div
              className={`rounded-xl border p-3 text-xs ${
                cypModulatorMode === 'INHIBITOR'
                  ? 'border-red-500/45 bg-red-500/15'
                  : 'border-emerald-500/45 bg-emerald-500/15'
              }`}
            >
              <p
                className={`font-bold ${
                  cypModulatorMode === 'INHIBITOR' ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {cypModulatorMode === 'INHIBITOR'
                  ? 'Simulação: Inibição Enzimática'
                  : 'Simulação: Indução Transcricional (PXR/CAR)'}
              </p>
              <p className="mt-1 leading-relaxed text-[var(--text-primary)]">
                {cypModulatorMode === 'INHIBITOR'
                  ? `Papel CYP de ${selectedDrug.name}: ${selectedDrug.cypRole}. Se for substrato CYP3A4/2D6, a AUC plasmática sobe e há risco de toxicidade; se for pró-fármaco, perde ativação!`
                  : `Rifampicina/Carbamazepina aumentam síntese de CYP3A4/UGT no núcleo do hepatócito, reduzindo meia-vida de substratos como ${selectedDrug.name} (${selectedDrug.cypRole}).`}
              </p>
            </div>
          )}
        </div>

        {/* Right: Reaction & Metabolism Cards */}
        <div className="space-y-2.5 lg:col-span-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
            <h2 className="font-display text-sm font-bold text-[var(--cyan-accent)]">
              {activeZoneMeta.title}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{activeZoneMeta.subtitle}</p>
          </div>

          <BiochemReactionCard
            badge="FASE I • OXIDAÇÃO / REDUÇÃO / HIDRÓLISE"
            pathway={selectedDrug.phase1Pathway}
            equation={selectedDrug.phase1Reaction}
            accent="amber"
            highlighted={selectedZone === 'PHASE1'}
          />

          <BiochemReactionCard
            badge="FASE II • CONJUGAÇÃO POLAR"
            pathway={selectedDrug.phase2Pathway}
            equation={selectedDrug.phase2Reaction}
            accent="purple"
            highlighted={selectedZone === 'PHASE2'}
          />

          <div className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <h3 className="font-display text-sm font-bold text-emerald-400">
              Perfil Enzimático & Metabólitos
            </h3>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Papel CYP450 / Transportador: {selectedDrug.cypRole}
            </p>
            <p className="text-xs text-[var(--text-primary)]">
              Metabólitos Ativos/Tóxicos: {selectedDrug.activeMetabolites}
            </p>
            <p className="text-xs font-semibold text-[var(--cyan-accent)]">
              Excreção Biliar vs Renal: {selectedDrug.biliaryRenalSplit}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Interações & Toxicidade: {selectedDrug.interactionsAndToxicity}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const BiochemReactionCard: React.FC<{
  badge: string;
  pathway: string;
  equation: string;
  accent: 'amber' | 'purple';
  highlighted: boolean;
}> = ({ badge, pathway, equation, accent, highlighted }) => {
  const borderClass = highlighted
    ? accent === 'amber'
      ? 'border-2 border-amber-400'
      : 'border-2 border-purple-400'
    : 'border border-[var(--border-subtle)]';
  const textClass = accent === 'amber' ? 'text-amber-400' : 'text-purple-400';

  return (
    <div className={`space-y-1.5 rounded-2xl bg-[var(--bg-surface)] p-3.5 ${borderClass}`}>
      <span className={`block text-[11px] font-bold ${textClass}`}>{badge}</span>
      <p className="text-xs font-semibold text-[var(--text-primary)]">{pathway}</p>
      <div className="rounded-xl bg-[var(--bg-void)] p-2.5">
        <p className="font-mono-code text-xs text-[var(--text-primary)]">{equation}</p>
      </div>
    </div>
  );
};
