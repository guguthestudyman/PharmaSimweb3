import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { TargetCellDiagramCanvas } from '../components/canvas/TargetCellDiagramCanvas';
import { usePharma } from '../context/PharmaContext';
import { resolveImmunologicalOutcome } from '../data/mechanisms/immunologicalOutcome';
import {
  BACTERIA_SUBTYPES,
  FUNGUS_SUBTYPES,
  HELMINTH_SUBTYPES,
  PROTOZOA_SUBTYPES,
  VIRUS_SUBTYPES,
  resolveBacteriaSubtype,
  resolveFungusSubtype,
  resolveHelminthSubtype,
  resolveMechanismVisualProfile,
  resolveProtozoaSubtype,
  resolveVirusSubtype,
  type BacteriaSubtypeId,
  type FungusSubtypeId,
  type HelminthSubtypeId,
  type ProtozoaSubtypeId,
  type VirusSubtypeId,
} from '../data/mechanisms/mechanismVisualProfile';
import { TARGET_CELL_MAP, TARGET_CELL_TYPES, resolveCellSteps, resolveCellType } from '../types/pharma';

export const TargetCellsScreen: React.FC = () => {
  const {
    allDrugs,
    selectedDrug,
    selectedCellType,
    selectCellType,
    selectDrug,
    favoritesMap,
    toggleFavorite,
    openStudyDrawer,
    generatingSimulationId,
    generateExclusiveSimulationForDrug,
  } = usePharma();

  const drugsForCell = useMemo(
    () => allDrugs.filter((d) => resolveCellType(d).id === selectedCellType),
    [allDrugs, selectedCellType]
  );

  const activeDrug = useMemo(() => {
    if (selectedDrug && resolveCellType(selectedDrug).id === selectedCellType) {
      return selectedDrug;
    }
    return drugsForCell[0] ?? selectedDrug;
  }, [selectedDrug, selectedCellType, drugsForCell]);

  // Auto-generate an exclusive molecular simulation for previously saved custom drugs without customSimulation
  useEffect(() => {
    if (
      activeDrug &&
      (activeDrug.isAiGenerated || activeDrug.isManualCustom) &&
      !activeDrug.customSimulation
    ) {
      void generateExclusiveSimulationForDrug(activeDrug, false);
    }
  }, [activeDrug, generateExclusiveSimulationForDrug]);

  const [bacteriaSubtype, setBacteriaSubtype] = useState<BacteriaSubtypeId>(() =>
    resolveBacteriaSubtype(activeDrug)
  );
  const [protozoaSubtype, setProtozoaSubtype] = useState<ProtozoaSubtypeId>(() =>
    resolveProtozoaSubtype(activeDrug)
  );
  const [fungusSubtype, setFungusSubtype] = useState<FungusSubtypeId>(() =>
    resolveFungusSubtype(activeDrug)
  );
  const [virusSubtype, setVirusSubtype] = useState<VirusSubtypeId>(() =>
    resolveVirusSubtype(activeDrug)
  );
  const [helminthSubtype, setHelminthSubtype] = useState<HelminthSubtypeId>(() =>
    resolveHelminthSubtype(activeDrug)
  );

  useEffect(() => {
    if (selectedCellType === 'BACTERIA') setBacteriaSubtype(resolveBacteriaSubtype(activeDrug));
    else if (selectedCellType === 'PROTOZOARIO') setProtozoaSubtype(resolveProtozoaSubtype(activeDrug));
    else if (selectedCellType === 'FUNGO') setFungusSubtype(resolveFungusSubtype(activeDrug));
    else if (selectedCellType === 'VIRUS') setVirusSubtype(resolveVirusSubtype(activeDrug));
    else if (selectedCellType === 'HELMINTO') setHelminthSubtype(resolveHelminthSubtype(activeDrug));
  }, [activeDrug?.id, selectedCellType]);

  // Smooth 3.2s playback animation
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const progressRef = useRef(0);
  progressRef.current = progress;

  const animKey = `${activeDrug?.id ?? ''}|${selectedCellType}|${bacteriaSubtype}|${protozoaSubtype}|${fungusSubtype}|${virusSubtype}|${helminthSubtype}|${replayNonce}`;
  const lastStartedKeyRef = useRef('');

  useEffect(() => {
    if (lastStartedKeyRef.current !== animKey) {
      lastStartedKeyRef.current = animKey;
      progressRef.current = 0;
      setProgress(0);
      setIsPlaying(true);
    }
  }, [animKey]);

  useEffect(() => {
    if (!isPlaying) return;
    let startProg = progressRef.current >= 0.99 ? 0 : progressRef.current;
    if (startProg === 0) {
      progressRef.current = 0;
      setProgress(0);
    }
    const durationMs = Math.max(250, (1 - startProg) * 3200);
    const startTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const frac = Math.min(1, elapsed / durationMs);
      // FastOutSlowIn cubic approximation
      const eased = 1 - Math.pow(1 - frac, 2.4);
      const next = startProg + (1 - startProg) * eased;
      progressRef.current = next;
      setProgress(next);
      if (frac < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsPlaying(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, animKey]);

  const jumpToStage = (stageIdx: number) => {
    setIsPlaying(false);
    const target = stageIdx === 0 ? 0.18 : stageIdx === 1 ? 0.52 : 1.0;
    progressRef.current = target;
    setProgress(target);
  };

  const cellMeta = TARGET_CELL_MAP[selectedCellType];
  const mechanismProfile = useMemo(() => resolveMechanismVisualProfile(activeDrug), [activeDrug]);
  const biochemSteps = useMemo(() => (activeDrug ? resolveCellSteps(activeDrug) : []), [activeDrug]);
  const immuneOutcome = useMemo(
    () => resolveImmunologicalOutcome(selectedCellType, activeDrug),
    [selectedCellType, activeDrug]
  );

  const isCompleted = progress >= 0.96;
  const activeStageIdx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;

  return (
    <div className="mx-auto max-w-6xl space-y-3 px-4 py-3 pb-24 md:pb-6">
      <h1 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
        {TARGET_CELL_TYPES.length} Layouts Exclusivos de Células Humanas, Pâncreas & Microrganismos
      </h1>

      {/* 30 Cell Selector Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
        {TARGET_CELL_TYPES.map((cell) => {
          const selected = cell.id === selectedCellType;
          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => selectCellType(cell.id)}
              className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                selected
                  ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-cyan-500/40'
              }`}
            >
              {cell.displayName}
            </button>
          );
        })}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left: Diagram + Subtypes + Stage Controls + Drug Selector */}
        <div className="space-y-3 lg:col-span-7">
          <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--cyan-accent)]">
                  {cellMeta.displayName}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {cellMeta.categoryLabel} • {cellMeta.keyOrganelle}
                </p>
              </div>
              <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-400">
                {drugsForCell.length} fármacos
              </span>
            </div>

            {/* Pathogen Subtype Selectors */}
            {selectedCellType === 'BACTERIA' && (
              <SubtypeChipStrip
                items={BACTERIA_SUBTYPES}
                selected={bacteriaSubtype}
                onSelect={setBacteriaSubtype}
                accentClass="text-emerald-400"
              />
            )}
            {selectedCellType === 'PROTOZOARIO' && (
              <SubtypeChipStrip
                items={PROTOZOA_SUBTYPES}
                selected={protozoaSubtype}
                onSelect={setProtozoaSubtype}
                accentClass="text-[var(--cyan-accent)]"
              />
            )}
            {selectedCellType === 'FUNGO' && (
              <SubtypeChipStrip
                items={FUNGUS_SUBTYPES}
                selected={fungusSubtype}
                onSelect={setFungusSubtype}
                accentClass="text-amber-400"
              />
            )}
            {selectedCellType === 'VIRUS' && (
              <SubtypeChipStrip
                items={VIRUS_SUBTYPES}
                selected={virusSubtype}
                onSelect={setVirusSubtype}
                accentClass="text-[var(--cyan-accent)]"
              />
            )}
            {selectedCellType === 'HELMINTO' && (
              <SubtypeChipStrip
                items={HELMINTH_SUBTYPES}
                selected={helminthSubtype}
                onSelect={setHelminthSubtype}
                accentClass="text-emerald-400"
              />
            )}

            {/* Mechanism Badge + Exclusive Custom Simulation Bar */}
            <div className="space-y-2">
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold"
                style={{
                  borderColor: `${mechanismProfile.accentColor}55`,
                  backgroundColor: `${mechanismProfile.accentColor}1A`,
                  color: mechanismProfile.accentColor,
                }}
              >
                <span className="min-w-0 truncate">
                  Mecanismo Animado: {mechanismProfile.title}
                </span>
                {activeDrug && (activeDrug.isAiGenerated || activeDrug.isManualCustom) && (
                  <button
                    type="button"
                    disabled={generatingSimulationId === activeDrug.id}
                    onClick={() => void generateExclusiveSimulationForDrug(activeDrug, true)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--cyan-accent)]/50 bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--cyan-accent)] transition hover:brightness-110 disabled:opacity-60"
                  >
                    {generatingSimulationId === activeDrug.id ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Gerando IA...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" />
                        <span>
                          {activeDrug.customSimulation
                            ? 'Regenerar Animação IA'
                            : 'Gerar Animação IA'}
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {mechanismProfile.customSimulation && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-1.5 text-[11px] text-[var(--text-muted)]">
                  <span>
                    <strong className="text-[var(--text-primary)]">Cofator:</strong>{' '}
                    {mechanismProfile.customSimulation.cofactorLabel}
                  </span>
                  <span>·</span>
                  <span>
                    <strong className="text-[var(--text-primary)]">Fluxo:</strong>{' '}
                    {mechanismProfile.customSimulation.cellularFlow.replace(/_/g, ' ')}
                  </span>
                  <span>·</span>
                  <span>
                    <strong className="text-[var(--text-primary)]">Modo:</strong>{' '}
                    {mechanismProfile.customSimulation.interactionMode.replace(/_/g, ' ')}
                  </span>
                </div>
              )}
            </div>

            {/* Canvas */}
            <div className="h-[290px] w-full overflow-hidden rounded-xl bg-[var(--bg-void)] sm:h-[320px]">
              <TargetCellDiagramCanvas
                cellType={selectedCellType}
                drugName={activeDrug?.name ?? cellMeta.displayName}
                progress={progress}
                mechanismProfile={mechanismProfile}
                molecularFormula={activeDrug?.molecularFormula}
                biochemSteps={biochemSteps}
                bacteriaSubtype={bacteriaSubtype}
                protozoaSubtype={protozoaSubtype}
                fungusSubtype={fungusSubtype}
                virusSubtype={virusSubtype}
                helminthSubtype={helminthSubtype}
                onStageSelected={jumpToStage}
              />
            </div>

            {/* Controls: Play/Pause, Replay, Slider */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isCompleted && !isPlaying) {
                    setReplayNonce((n) => n + 1);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-[var(--cyan-accent)] transition hover:bg-cyan-500/30"
                aria-label={isPlaying ? 'Pausar mecanismo' : 'Reproduzir mecanismo'}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={() => setReplayNonce((n) => n + 1)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-2)] text-[var(--cyan-accent)] transition hover:brightness-110"
                aria-label="Repetir ação farmacológica"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={progress}
                onChange={(e) => {
                  setIsPlaying(false);
                  const val = parseFloat(e.target.value);
                  progressRef.current = val;
                  setProgress(val);
                }}
                className="flex-1 accent-[#00E5FF]"
                aria-label="Progresso do mecanismo celular"
              />
            </div>

            {/* 3 Stage Chips */}
            <div className="flex flex-wrap gap-1.5">
              {mechanismProfile.stageLabels.map((label, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpToStage(idx)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    activeStageIdx === idx
                      ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Completion Outcome Banner */}
            {isCompleted && activeDrug && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/45 bg-emerald-500/15 p-2.5 text-xs text-[var(--text-primary)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong>Desfecho bem-sucedido:</strong> {activeDrug.cellularEffect}
                </span>
              </div>
            )}
          </div>

          {/* Drugs Acting on This Cell */}
          {drugsForCell.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-[var(--cyan-accent)]">
                Fármacos atuantes em {cellMeta.displayName}
              </h3>
              <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
                {drugsForCell.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => selectDrug(d)}
                    className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      d.id === activeDrug?.id
                        ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Detailed Mechanism Card & Immunological Resolution */}
        {activeDrug && (
          <div className="space-y-3 lg:col-span-5">
            <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-[var(--cyan-accent)]">
                    {activeDrug.name} ({activeDrug.drugBankId})
                  </h3>
                  {activeDrug.molecularFormula && (
                    <span className="font-mono-code mt-0.5 inline-block rounded-lg bg-cyan-500/15 px-2 py-0.5 text-[11px] font-bold text-[var(--cyan-accent)]">
                      {activeDrug.molecularFormula}
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleFavorite(activeDrug)}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                      favoritesMap[activeDrug.id]
                        ? 'border-amber-400 bg-amber-500/20 text-amber-400'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)] hover:text-amber-400'
                    }`}
                    title={favoritesMap[activeDrug.id] ? 'Remover favorito' : 'Favoritar fármaco'}
                    aria-label="Alternar favorito"
                  >
                    <Star
                      className={`h-4 w-4 ${favoritesMap[activeDrug.id] ? 'fill-current' : ''}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => openStudyDrawer('notes')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 text-[11px] font-semibold text-[var(--cyan-accent)] transition hover:border-[var(--cyan-accent)]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Notas</span>
                  </button>
                </div>
              </div>

              {selectedCellType === 'BACTERIA' && (
                <p className="text-xs text-emerald-400">
                  Morfologia:{' '}
                  {BACTERIA_SUBTYPES.find((b) => b.id === bacteriaSubtype)?.displayName} —{' '}
                  {BACTERIA_SUBTYPES.find((b) => b.id === bacteriaSubtype)?.shortDesc}
                </p>
              )}
              {selectedCellType === 'PROTOZOARIO' && (
                <p className="text-xs text-[var(--cyan-accent)]">
                  Espécie:{' '}
                  {PROTOZOA_SUBTYPES.find((p) => p.id === protozoaSubtype)?.displayName} —{' '}
                  {PROTOZOA_SUBTYPES.find((p) => p.id === protozoaSubtype)?.shortDesc}
                </p>
              )}
              {selectedCellType === 'FUNGO' && (
                <p className="text-xs text-amber-400">
                  Morfologia:{' '}
                  {FUNGUS_SUBTYPES.find((f) => f.id === fungusSubtype)?.displayName} —{' '}
                  {FUNGUS_SUBTYPES.find((f) => f.id === fungusSubtype)?.shortDesc}
                </p>
              )}
              {selectedCellType === 'VIRUS' && (
                <p className="text-xs text-[var(--cyan-accent)]">
                  Família Viral: {VIRUS_SUBTYPES.find((v) => v.id === virusSubtype)?.displayName} —{' '}
                  {VIRUS_SUBTYPES.find((v) => v.id === virusSubtype)?.shortDesc}
                </p>
              )}
              {selectedCellType === 'HELMINTO' && (
                <p className="text-xs text-emerald-400">
                  Classe: {HELMINTH_SUBTYPES.find((h) => h.id === helminthSubtype)?.displayName} —{' '}
                  {HELMINTH_SUBTYPES.find((h) => h.id === helminthSubtype)?.shortDesc}
                </p>
              )}

              {activeDrug.drugBankSourceNote && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Origem: {activeDrug.drugBankSourceNote}
                </p>
              )}

              <p className="text-xs font-bold text-emerald-400">
                Alvo Molecular: {activeDrug.molecularTarget}
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                {activeDrug.mechanismOfAction}
              </p>

              <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3">
                <span className="block text-[11px] font-bold text-[var(--cyan-accent)]">
                  Cascata Bioquímica Intracelular ({cellMeta.displayName})
                </span>
                {biochemSteps.map((stepText, idx) => (
                  <p key={idx} className="text-xs text-[var(--text-primary)]">
                    {idx + 1}. {stepText.replace(new RegExp(`^${idx + 1}\\.`), '').trim()}
                  </p>
                ))}
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3">
                <span className="block text-[11px] font-bold text-amber-400">
                  Reação Química no Alvo
                </span>
                <p className="font-mono-code mt-1 text-xs text-[var(--text-primary)]">
                  {activeDrug.chemicalReaction}
                </p>
              </div>

              <p className="text-xs text-[var(--text-primary)]">
                <strong>Efeito Celular:</strong> {activeDrug.cellularEffect}
              </p>

              {/* Immunological Resolution Box */}
              <div className="space-y-1 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Resposta Imunológica & Desfecho Tecidual</span>
                </div>
                <p className="text-xs text-[var(--text-primary)]">
                  <strong>Efetor:</strong> {immuneOutcome.effectorCell}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {immuneOutcome.immunePathway}
                </p>
                <p className="text-xs font-medium text-emerald-300">
                  {immuneOutcome.finalResolution}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function SubtypeChipStrip<T extends string>({
  items,
  selected,
  onSelect,
  accentClass,
}: {
  items: { id: T; displayName: string; shortDesc: string }[];
  selected: T;
  onSelect: (id: T) => void;
  accentClass: string;
}) {
  const current = items.find((i) => i.id === selected);
  return (
    <div className="space-y-1">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {items.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => onSelect(sub.id)}
            className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              sub.id === selected
                ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
            }`}
          >
            {sub.displayName}
          </button>
        ))}
      </div>
      {current && <p className={`text-[11px] font-medium ${accentClass}`}>{current.shortDesc}</p>}
    </div>
  );
}
