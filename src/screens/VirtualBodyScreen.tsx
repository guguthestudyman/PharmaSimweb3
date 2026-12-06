import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Mic,
  Microscope,
  Pause,
  Play,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { PkCurveCanvas } from '../components/canvas/PkCurveCanvas';
import { VirtualHumanCanvas } from '../components/canvas/VirtualHumanCanvas';
import { usePharma } from '../context/PharmaContext';
import {
  VIRTUAL_ORGAN_MAP,
  VIRTUAL_ORGANS,
  resolveCellType,
  resolveOrgan,
} from '../types/pharma';
import {
  analyzeDrugInteraction,
  computePkTelemetry,
  computeRegimeConcentration,
} from '../utils/pkMath';
import { cleanSpokenDrugQuery, startPortugueseVoiceRecognition } from '../utils/voiceHelper';

export const VirtualBodyScreen: React.FC = () => {
  const {
    allDrugs,
    selectedDrug,
    selectedOrgan,
    pkTimeHours,
    isPkPlaying,
    doseFactor,
    multiDose,
    intervalHours,
    coadministeredDrugId,
    isDarkTheme,
    favoritesMap,
    selectDrug,
    selectOrgan,
    setPkTimeHours,
    togglePkPlay,
    setDoseFactor,
    setMultiDose,
    setIntervalHours,
    setCoadministeredDrugId,
    setActiveTab,
    openAiDialog,
    openAiDialogAndSynthesize,
    openStudyDrawer,
    toggleFavorite,
    saveCurrentSimulation,
    showToast,
  } = usePharma();

  const [showCatalogPicker, setShowCatalogPicker] = useState(false);
  const [showSaveSimBox, setShowSaveSimBox] = useState(false);
  const [simTitleInput, setSimTitleInput] = useState('');
  const [simNoteInput, setSimNoteInput] = useState('');

  const featuredAndAiDrugs = useMemo(
    () => allDrugs.filter((d) => d.isFeaturedDocDrug || d.isAiGenerated || d.isManualCustom),
    [allDrugs]
  );

  const coadministeredDrug = useMemo(
    () => allDrugs.find((d) => d.id === coadministeredDrugId) ?? null,
    [allDrugs, coadministeredDrugId]
  );

  const interactionReport = useMemo(() => {
    if (!selectedDrug || !coadministeredDrug) return null;
    return analyzeDrugInteraction(selectedDrug, coadministeredDrug);
  }, [selectedDrug, coadministeredDrug]);

  const sortedInteractionOptions = useMemo(() => {
    if (!selectedDrug) return [];
    return allDrugs.filter((d) => d.id !== selectedDrug.id);
  }, [allDrugs, selectedDrug]);

  if (!selectedDrug) return null;

  const primaryOrganMeta = resolveOrgan(selectedDrug);
  const inspectedOrganMeta = VIRTUAL_ORGAN_MAP[selectedOrgan];
  const displayTimeHours = multiDose ? Math.min(48, pkTimeHours * 2) : pkTimeHours;
  const plasmaPercent = Math.round(
    computeRegimeConcentration(
      selectedDrug,
      displayTimeHours,
      doseFactor,
      multiDose,
      intervalHours
    ) * 100
  );

  const telemetry = computePkTelemetry(
    selectedDrug,
    displayTimeHours,
    doseFactor,
    multiDose,
    intervalHours
  );

  const drugBankUrl = selectedDrug.drugBankId.startsWith('DB')
    ? `https://go.drugbank.com/drugs/${selectedDrug.drugBankId}`
    : `https://go.drugbank.com/unearth/q?query=${encodeURIComponent(selectedDrug.name)}`;

  const isFav = Boolean(favoritesMap[selectedDrug.id]);

  const handleSaveSimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const defaultTitle = `${selectedDrug.name} · ${
      multiDose ? `q${intervalHours}h` : 'Dose Única'
    } (${doseFactor.toFixed(1)}x)`;
    await saveCurrentSimulation(
      simTitleInput.trim() || defaultTitle,
      coadministeredDrugId,
      simNoteInput
    );
    setSimTitleInput('');
    setSimNoteInput('');
    setShowSaveSimBox(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-3.5 px-4 py-3 pb-24 md:pb-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
          Atlas Anatômico & Simulador Farmacocinético
        </h1>
        <button
          type="button"
          onClick={() => setShowCatalogPicker(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)]"
        >
          <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--cyan-accent)]" />
          <span>Catálogo ({allDrugs.length})</span>
        </button>
      </div>

      {/* Featured + AI + Manual Drug Quick Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {featuredAndAiDrugs.map((d) => {
          const active = d.id === selectedDrug.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => selectDrug(d)}
              className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-cyan-500/40'
              }`}
            >
              {d.isAiGenerated ? `IA: ${d.name}` : d.isManualCustom ? `Manual: ${d.name}` : d.name}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => openAiDialog()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-[var(--cyan-accent)] transition hover:bg-cyan-500/20"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>+ Adicionar com IA</span>
        </button>
      </div>

      {/* Active Drug Header Banner */}
      <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-[var(--cyan-accent)] sm:text-xl">
              {selectedDrug.name}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {selectedDrug.drugClass} · {selectedDrug.drugBankId}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void toggleFavorite(selectedDrug)}
              className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold transition ${
                isFav
                  ? 'border-amber-400 bg-amber-500/20 text-amber-500'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-amber-400'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
              <span>{isFav ? 'Favorito' : 'Favoritar'}</span>
            </button>
            <button
              type="button"
              onClick={() => openStudyDrawer('notes')}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--cyan-accent)]" />
              <span>Notas</span>
            </button>
            <a
              href={drugBankUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-2.5 text-xs font-bold text-[var(--cyan-accent)] transition hover:bg-cyan-500/25"
            >
              <span>DrugBank</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* 6 PK Stat Boxes */}
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          <PkStatPill label="Via" value={selectedDrug.route} accent="cyan" />
          <PkStatPill label="F" value={`${selectedDrug.bioavailabilityPercent}%`} accent="emerald" />
          <PkStatPill label="Tmax" value={`${selectedDrug.tmaxHours}h`} accent="amber" />
          <PkStatPill label="t½" value={`${selectedDrug.halfLifeHours}h`} accent="purple" />
          <PkStatPill label="Vd" value={`${Math.round(selectedDrug.vdLiters)}L`} accent="cyan" />
          <PkStatPill label="Lig. Prot." value={`${selectedDrug.proteinBindingPercent}%`} accent="emerald" />
        </div>
      </div>

      {/* Responsive Split: Virtual Human + PK Simulator */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {/* Left: Virtual Body Atlas */}
        <div className="flex flex-col gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-bold text-[var(--text-primary)]">
              Atlas Anatômico Virtual (Toque no Órgão)
            </span>
            <span className="text-xs font-semibold text-emerald-500">
              Alvo: {primaryOrganMeta.displayName}
            </span>
          </div>

          <div className="h-[460px] w-full overflow-hidden rounded-xl bg-[var(--bg-void)] sm:h-[480px]">
            <VirtualHumanCanvas
              drug={selectedDrug}
              selectedOrgan={selectedOrgan}
              doseFactor={doseFactor}
              pkTimeHours={pkTimeHours}
              isDark={isDarkTheme}
              onOrganSelected={selectOrgan}
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {VIRTUAL_ORGANS.map((organ) => (
              <button
                key={organ.id}
                type="button"
                onClick={() => selectOrgan(organ.id)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  organ.id === selectedOrgan
                    ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {organ.displayName}
              </button>
            ))}
          </div>
        </div>

        {/* Right: PK Simulator, Clinical Interaction Checker & Organ Mechanism */}
        <div className="flex flex-col gap-3.5">
          {/* Interactive PK Curve Card */}
          <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    Simulador PK Interativo (Arraste no Gráfico)
                  </h3>
                </div>
                <p className="font-mono-code text-xs font-semibold tabular-nums text-[var(--cyan-accent)]">
                  t = {displayTimeHours.toFixed(1)}h · Cp = {plasmaPercent}% Cmax · Dose{' '}
                  {doseFactor.toFixed(1)}x
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSaveSimBox((v) => !v)}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 text-[11px] font-bold text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)]"
                  title="Salvar simulação atual na conta"
                >
                  <Save className="h-3.5 w-3.5 text-[var(--cyan-accent)]" />
                  <span className="hidden sm:inline">Salvar</span>
                </button>
                <button
                  type="button"
                  onClick={togglePkPlay}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/20 text-[var(--cyan-accent)] transition hover:bg-cyan-500/30"
                  aria-label={isPkPlaying ? 'Pausar PK' : 'Reproduzir PK'}
                >
                  {isPkPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {showSaveSimBox && (
              <form
                onSubmit={(e) => void handleSaveSimSubmit(e)}
                className="space-y-2 rounded-xl border border-cyan-500/35 bg-[var(--bg-void)] p-3 text-xs"
              >
                <input
                  type="text"
                  value={simTitleInput}
                  onChange={(e) => setSimTitleInput(e.target.value)}
                  placeholder={`Título (ex: ${selectedDrug.name} q${intervalHours}h)`}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={simNoteInput}
                  onChange={(e) => setSimNoteInput(e.target.value)}
                  placeholder="Nota clínica do cenário (opcional)..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowSaveSimBox(false)}
                    className="rounded-lg px-2.5 py-1 text-[11px] text-[var(--text-muted)]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[var(--cyan-accent)] px-3 py-1 text-[11px] font-bold text-[#07111C]"
                  >
                    Salvar Cenário
                  </button>
                </div>
              </form>
            )}

            {/* Single vs Multi-Dose & Telemetry Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-1.5 text-[11px]">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMultiDose(false)}
                  className={`rounded-lg px-2 py-1 font-bold transition ${
                    !multiDose
                      ? 'bg-cyan-500/20 text-[var(--cyan-accent)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Dose Única
                </button>
                <button
                  type="button"
                  onClick={() => setMultiDose(true)}
                  className={`rounded-lg px-2 py-1 font-bold transition ${
                    multiDose
                      ? 'bg-cyan-500/20 text-[var(--cyan-accent)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Múltiplas Doses
                </button>
                {multiDose && (
                  <div className="ml-1 flex items-center gap-1">
                    {[8, 12, 24].map((tau) => (
                      <button
                        key={tau}
                        type="button"
                        onClick={() => setIntervalHours(tau)}
                        className={`font-mono-code rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                          intervalHours === tau
                            ? 'border-[var(--cyan-accent)] text-[var(--cyan-accent)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        q{tau}h
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <span
                className={`inline-flex items-center gap-1 font-bold ${
                  telemetry.therapeuticWindowStatus === 'ACIMA_MTC'
                    ? 'text-red-500'
                    : telemetry.therapeuticWindowStatus === 'JANELA_TERAPEUTICA'
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                }`}
              >
                {telemetry.therapeuticWindowStatus === 'ACIMA_MTC' ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Acima MTC</span>
                  </>
                ) : telemetry.therapeuticWindowStatus === 'JANELA_TERAPEUTICA' ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Janela Terapêutica</span>
                  </>
                ) : (
                  <>
                    <Activity className="h-3.5 w-3.5" />
                    <span>Subterapêutica</span>
                  </>
                )}
              </span>
            </div>

            <div className="h-[190px] w-full overflow-hidden rounded-xl bg-[var(--bg-void)]">
              <PkCurveCanvas
                drug={selectedDrug}
                pkTimeHours={pkTimeHours}
                doseFactor={doseFactor}
                isDark={isDarkTheme}
                multiDose={multiDose}
                intervalHours={intervalHours}
                coadministeredDrug={coadministeredDrug}
                onTimeScrub={setPkTimeHours}
              />
            </div>

            <input
              type="range"
              min={0}
              max={24}
              step={0.1}
              value={pkTimeHours}
              onChange={(e) => setPkTimeHours(parseFloat(e.target.value))}
              className="w-full accent-[#00E5FF]"
              aria-label="Tempo farmacocinético em horas"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-[var(--text-muted)]">Dose:</span>
                {[0.5, 1.0, 1.5, 2.0].map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => setDoseFactor(factor)}
                    className={`font-mono-code rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                      doseFactor === factor
                        ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                    }`}
                  >
                    {factor.toFixed(1)}x
                  </button>
                ))}
              </div>
              <p className="font-mono-code text-[11px] tabular-nums text-[var(--text-muted)]">
                ke {telemetry.kePerHour.toFixed(2)}h⁻¹ · t_ss ~{telemetry.steadyStateHours}h
                {multiDose ? ` · R=${telemetry.accumulationRatio}x` : ''}
              </p>
            </div>
          </div>

          {/* Clinical Drug-Drug Interaction Checker (Co-administration) */}
          <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Verificador de Interação Clínica (Co-administração)
                </h3>
              </div>
              {coadministeredDrug && (
                <button
                  type="button"
                  onClick={() => setCoadministeredDrugId('')}
                  className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Limpar
                </button>
              )}
            </div>

            <select
              value={coadministeredDrugId}
              onChange={(e) => setCoadministeredDrugId(e.target.value)}
              aria-label="Selecionar fármaco co-administrado"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
            >
              <option value="">
                Comparar curva PK & analisar interações com outro fármaco...
              </option>
              {sortedInteractionOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.cypRole || d.drugClass})
                </option>
              ))}
            </select>

            {interactionReport && (
              <div
                className={`space-y-2 rounded-xl border p-3 text-xs ${
                  interactionReport.severity === 'ALTA'
                    ? 'border-red-500/45 bg-red-500/10'
                    : interactionReport.severity === 'MODERADA'
                      ? 'border-amber-500/45 bg-amber-500/10'
                      : interactionReport.severity === 'BAIXA'
                        ? 'border-cyan-500/45 bg-cyan-500/10'
                        : 'border-emerald-500/45 bg-emerald-500/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--text-primary)]">
                    {interactionReport.headline}
                  </span>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                      interactionReport.severity === 'ALTA'
                        ? 'bg-red-500 text-white'
                        : interactionReport.severity === 'MODERADA'
                          ? 'bg-amber-500 text-[#07111C]'
                          : interactionReport.severity === 'BAIXA'
                            ? 'bg-cyan-500 text-[#07111C]'
                            : 'bg-emerald-500 text-[#07111C]'
                    }`}
                  >
                    Risco {interactionReport.severity}
                  </span>
                </div>
                {interactionReport.pkMechanisms.map((m, i) => (
                  <p key={`pk-${i}`} className="text-[11px] text-[var(--text-primary)]">
                    <strong>PK:</strong> {m}
                  </p>
                ))}
                {interactionReport.pdMechanisms.map((m, i) => (
                  <p key={`pd-${i}`} className="text-[11px] text-[var(--text-primary)]">
                    <strong>PD:</strong> {m}
                  </p>
                ))}
                <p className="text-[11px] font-semibold text-[var(--cyan-accent)]">
                  Conduta: {interactionReport.clinicalRecommendation}
                </p>
              </div>
            )}
          </div>

          {/* Inspected Organ Details & Actions */}
          <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--cyan-accent)]">
                Órgão Inspecionado: {inspectedOrganMeta.displayName}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">{inspectedOrganMeta.physiologicalRole}</p>
            </div>

            {selectedOrgan === primaryOrganMeta.id ? (
              <p className="text-xs font-bold text-emerald-500">
                Local Primário de Ação: {selectedDrug.molecularTarget}
              </p>
            ) : (
              <p className="text-xs text-[var(--text-primary)]">
                {selectedOrgan === 'FIGADO'
                  ? `Metabolismo Hepático: ${selectedDrug.phase1Pathway} / ${selectedDrug.phase2Pathway}`
                  : selectedOrgan === 'RINS'
                    ? `Depuração: ${selectedDrug.biliaryRenalSplit}`
                    : selectedOrgan === 'INTESTINO'
                      ? `Absorção (${selectedDrug.route}): F = ${selectedDrug.bioavailabilityPercent}%`
                      : `Alvo principal deste fármaco: ${primaryOrganMeta.displayName} (${resolveCellType(selectedDrug).displayName})`}
              </p>
            )}

            <div>
              <h4 className="text-xs font-bold text-[var(--cyan-accent)]">Mecanismo de Ação</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-primary)]">
                {selectedDrug.mechanismOfAction}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-2.5">
              <span className="block text-[11px] font-bold text-amber-500">
                Reação Química / Molecular
              </span>
              <p className="font-mono-code mt-1 text-xs text-[var(--text-primary)]">
                {selectedDrug.chemicalReaction}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setActiveTab('cells')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--cyan-accent)] px-3 py-2.5 text-xs font-bold text-[#07111C] transition hover:brightness-110"
              >
                <Microscope className="h-4 w-4 shrink-0" />
                <span className="truncate">Célula: {resolveCellType(selectedDrug).displayName}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('hepatocyte')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-bold text-[#07111C] transition hover:bg-amber-400"
              >
                <FlaskConical className="h-4 w-4 shrink-0" />
                <span>Hepatócito</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Picker Modal */}
      {showCatalogPicker && (
        <CatalogPickerModal
          drugs={allDrugs}
          selectedDrugId={selectedDrug.id}
          onSelect={(d) => {
            selectDrug(d);
            setShowCatalogPicker(false);
          }}
          onOpenAiWithQuery={(q) => {
            setShowCatalogPicker(false);
            openAiDialogAndSynthesize(q);
          }}
          onVoiceFeedback={showToast}
          onClose={() => setShowCatalogPicker(false)}
        />
      )}
    </div>
  );
};

const PkStatPill: React.FC<{
  label: string;
  value: string;
  accent: 'cyan' | 'emerald' | 'amber' | 'purple';
}> = ({ label, value, accent }) => {
  const cls =
    accent === 'cyan'
      ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-500'
      : accent === 'emerald'
        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500'
        : accent === 'amber'
          ? 'border-amber-500/35 bg-amber-500/10 text-amber-500'
          : 'border-purple-500/35 bg-purple-500/10 text-purple-400';

  return (
    <div className={`shrink-0 rounded-xl border px-2.5 py-1.5 ${cls}`}>
      <span className="block text-[10px] font-semibold uppercase">{label}</span>
      <span className="font-mono-code text-xs font-bold tabular-nums text-[var(--text-primary)]">
        {value}
      </span>
    </div>
  );
};

interface CatalogPickerModalProps {
  drugs: ReturnType<typeof usePharma>['allDrugs'];
  selectedDrugId: string;
  onSelect: (drug: NonNullable<ReturnType<typeof usePharma>['selectedDrug']>) => void;
  onOpenAiWithQuery: (query: string) => void;
  onVoiceFeedback: (msg: string) => void;
  onClose: () => void;
}

const CatalogPickerModal: React.FC<CatalogPickerModalProps> = ({
  drugs,
  selectedDrugId,
  onSelect,
  onOpenAiWithQuery,
  onVoiceFeedback,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return drugs;
    return drugs.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.drugClass.toLowerCase().includes(q) ||
        d.drugBankId.toLowerCase().includes(q)
    );
  }, [drugs, query]);

  const handleVoice = () => {
    if (listening) {
      stopRef.current?.();
      stopRef.current = null;
      setListening(false);
      return;
    }
    setListening(true);
    stopRef.current = startPortugueseVoiceRecognition(
      (cleaned) => setQuery(cleanSpokenDrugQuery(cleaned) || cleaned),
      onVoiceFeedback,
      () => {
        setListening(false);
        stopRef.current = null;
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
            Catálogo Farmacológico ({drugs.length})
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[var(--border-subtle)] p-3">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar ou falar fármaco..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] py-2 pl-9 pr-16 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
            />
            <div className="absolute right-1.5 flex items-center gap-0.5">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-lg p-1 text-[var(--text-muted)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={handleVoice}
                className={`rounded-lg p-1 ${
                  listening ? 'text-red-400' : 'text-[var(--cyan-accent)]'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {filtered.length === 0 && query.trim() && (
            <button
              type="button"
              onClick={() => onOpenAiWithQuery(query.trim())}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2 text-xs font-bold text-[var(--cyan-accent)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Adicionar "{query.trim()}" via DrugBank + IA</span>
            </button>
          )}
        </div>

        <div className="flex-1 divide-y divide-[var(--border-subtle)]/40 overflow-y-auto px-3 py-1">
          {filtered.map((d) => {
            const current = d.id === selectedDrugId;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelect(d)}
                className="flex w-full items-center justify-between gap-2 py-2.5 text-left transition hover:bg-[var(--bg-surface-2)]/40"
              >
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs ${
                      current
                        ? 'font-bold text-[var(--cyan-accent)]'
                        : 'font-semibold text-[var(--text-primary)]'
                    }`}
                  >
                    {d.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                    {d.drugClass} · {d.drugBankId}
                  </p>
                </div>
                {current && <Check className="h-4 w-4 shrink-0 text-[var(--cyan-accent)]" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
