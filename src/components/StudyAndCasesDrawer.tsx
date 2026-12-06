import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Loader2,
  PlayCircle,
  Save,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { usePharma } from '../context/PharmaContext';
import type {
  StudyMasteryStatus,
  StudyQuizContextMode,
  StudyQuizDifficulty,
} from '../types/pharma';

interface ClinicalCaseSpec {
  id: string;
  title: string;
  specialty: string;
  drugId: string;
  vignette: string;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string;
}

const CLINICAL_CASES: ClinicalCaseSpec[] = [
  {
    id: 'case_tb_mdr_pretomanid',
    title: 'Caso 1 · Tuberculose MDR (Esquema BPaL)',
    specialty: 'Infectologia / Pneumologia',
    drugId: 'pretomanid',
    vignette:
      'Paciente de 34 anos com tuberculose pulmonar multirresistente (MDR-TB) inicia esquema BPaL (Bedaquilina + Pretomanid + Linezolida).',
    question:
      'Qual é o duplo mecanismo exclusivo do Pretomanid tanto em bacilos replicantes quanto em hipóxicos latentes?',
    options: [
      'Bloqueia rpoB e induz CYP3A4 no macrófago',
      'Ativação via Ddn (F420H₂) inibindo ácidos micólicos e liberando NO• anaeróbio',
      'Acilação irreversível das PBPs com lise osmótica de parede Gram-positiva',
      'Inibição reversível da subunidade 30S impedindo ligação do aa-tRNA',
    ],
    correctIndex: 1,
    rationale:
      'O Pretomanid é bioativado pela nitrorredutase micobacteriana Ddn dependente de F420H₂: em aerobiose bloqueia a síntese de ácidos micólicos e em hipóxia libera óxido nítrico (NO•), colapsando bacilos dormentes.',
  },
  {
    id: 'case_paracetamol_nac',
    title: 'Caso 2 · Intoxicação Aguda por Paracetamol',
    specialty: 'Emergência / Toxicologia',
    drugId: 'nac',
    vignette:
      'Jovem de 22 anos admitida 6 horas após ingestão intencional de 18 g de paracetamol. TGO em elevação e nível sérico acima da linha de tratamento no nomograma de Rumack-Matthew.',
    question:
      'Qual o papel bioquímico preciso da N-acetilcisteína (NAC) no hepatócito?',
    options: [
      'Inibe competitivamente a enzima álcool desidrogenase (ADH)',
      'Fornece L-cisteína para regenerar Glutationa (GSH) e neutralizar o metabólito NAPQI',
      'Desloca diretamente o paracetamol das proteínas plasmáticas renais',
      'Induz glucuronidação UGT1A1 imediata sem alterar reservas celulares',
    ],
    correctIndex: 1,
    rationale:
      'Quando UGT e sulfotransferases saturam, o CYP2E1 converte o paracetamol em NAPQI eletrofílico. A NAC doa grupos sulfidrila (via L-cisteína) para ressintetizar GSH e conjugar o NAPQI em ácido mercaptúrico atóxico.',
  },
  {
    id: 'case_cyp_rifampicina_varfarina',
    title: 'Caso 3 · Politerapia & Indução CYP450',
    specialty: 'Clínica Médica',
    drugId: 'rifampicina',
    vignette:
      'Paciente anticoagulado com varfarina (INR estável em 2,5) inicia Rifampicina por infecção osteoarticular associada a prótese. Após 10 dias, o INR cai para 1,3.',
    question:
      'Qual mecanismo explica a perda abrupta do efeito anticoagulante da varfarina?',
    options: [
      'Inibição de CYP2C9 elevando a fração livre plasmática da S-varfarina',
      'Ativação de receptor nuclear PXR com forte indução transcricional de CYP2C9/CYP3A4',
      'Quelação intestinal irreversível impedindo absorção oral da varfarina',
      'Compensação renal por bloqueio de SGLT2 proximal',
    ],
    correctIndex: 1,
    rationale:
      'A Rifampicina é um potente indutor de CYP2C9, CYP3A4 e P-gp via PXR, acelerando a depuração da S-varfarina (substrato CYP2C9) e exigindo vigilância rigorosa do INR ao iniciar ou suspender o esquema.',
  },
  {
    id: 'case_dapa_ic_nefro',
    title: 'Caso 4 · Nefroproteção & Insuficiência Cardíaca',
    specialty: 'Cardiologia / Nefrologia',
    drugId: 'dapagliflozina',
    vignette:
      'Paciente de 64 anos com ICFEr e doença renal crônica estágio 3a (TFGe 48 mL/min/1,73m²) recebe dapagliflozina 10 mg/dia.',
    question:
      'Como o bloqueio de SGLT2 no túbulo proximal reduz a pressão intraglomerular a longo prazo?',
    options: [
      'Aumenta aporte de Na⁺ e glicose à mácula densa, restaurando o feedback tubuloglomerular',
      'Inibe diretamente os canais ENaC no ducto coletor induzindo retenção de K⁺',
      'Bloqueia receptores AT1R na arteríola eferente com vasodilatação seletiva',
      'Causa fosfolipidose lisossomal mediada por megalina',
    ],
    correctIndex: 0,
    rationale:
      'A inibição de SGLT2 em S1/S2 aumenta o NaCl que chega à mácula densa; a sinalização por adenosina promove vasoconstrição da arteríola aferente, normalizando a hiperfiltração glomerular.',
  },
  {
    id: 'case_status_epilepticus_gaba',
    title: 'Caso 5 · Estado de Mal Epiléptico',
    specialty: 'Neurologia / Emergência',
    drugId: 'diazepam',
    vignette:
      'Paciente em crise tônico-clônica generalizada contínua há 7 minutos recebe Diazepam EV em bolus com rápida passagem pela BHE.',
    question:
      'Qual alteração biofísica o Diazepam promove no receptor GABA-A pós-sináptico?',
    options: [
      'Aumenta a duração média de abertura do canal sem necessidade de GABA',
      'Aumenta a frequência de abertura do canal de Cl⁻ na presença de GABA endógeno (sítio α/γ2)',
      'Bloqueia o poro aberto do canal NMDA dependente de voltagem',
      'Inibe a acetilcolinesterase elevando ACh na fenda cortical',
    ],
    correctIndex: 1,
    rationale:
      'Benzodiazepínicos atuam como moduladores alostéricos positivos (PAM) na interface α/γ2 do GABA-A, elevando a frequência de abertura do canal de Cl⁻ e hiperpolarizando o neurônio (diferente dos barbitúricos, que aumentam a duração).',
  },
  {
    id: 'case_sepsis_pseudomonas',
    title: 'Caso 6 · Pneumonia Hospitalar por Pseudomonas',
    specialty: 'Terapia Intensiva',
    drugId: 'piperacilina_tazobactam',
    vignette:
      'Paciente em ventilação mecânica desenvolve PAV por Pseudomonas aeruginosa. Optou-se por Piperacilina-Tazobactam em infusão estendida.',
    question:
      'Qual vantagem farmacodinâmica justifica a associação de Tazobactam + infusão estendida (T > CIM)?',
    options: [
      'Tazobactam inibe β-lactamases permitindo que a piperacilina acile PBP3 por maior tempo acima da CIM',
      'Tazobactam bloqueia bombas de efluxo MexAB por ligação covalente ao DNA bacteriano',
      'Piperacilina liga-se à subunidade ribossômica 50S com efeito pós-antibiótico de 24h',
      'O composto atua exclusivamente por quelação de íons Mg²⁺ externos',
    ],
    correctIndex: 0,
    rationale:
      'β-lactâmicos exibem atividade tempo-dependente (fT > CIM). O Tazobactam protege a ureidopenicilina contra β-lactamases para manter a acilação de PBP3 e septação bacteriana.',
  },
];

const MASTERY_LABELS: { id: StudyMasteryStatus; label: string; colorClass: string }[] = [
  { id: 'REVISAR', label: 'Revisar', colorClass: 'border-amber-500/40 bg-amber-500/15 text-amber-500' },
  { id: 'EM_ESTUDO', label: 'Em Estudo', colorClass: 'border-cyan-500/40 bg-cyan-500/15 text-[var(--cyan-accent)]' },
  { id: 'DOMINADO', label: 'Dominado ✓', colorClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500' },
];

const QUICK_DEMAND_PRESETS: { label: string; prompt: string }[] = [
  {
    label: 'Interações CYP450',
    prompt: 'Indutores e inibidores de CYP3A4/CYP2C9 com impacto clínico e ajuste de dose',
  },
  {
    label: 'PK & Ajuste Renal',
    prompt: 'Farmacocinética aplicada: volume de distribuição, meia-vida, estado de equilíbrio e ajuste na DRC',
  },
  {
    label: 'Mecanismos Moleculares',
    prompt: 'Alvos moleculares exatos, receptores, segundos mensageiros e diferenciais farmacodinâmicos',
  },
  {
    label: 'Toxicologia & Antídotos',
    prompt: 'Intoxicações agudas na emergência, toxicidades dose-dependentes e antídotos específicos',
  },
  {
    label: 'Residência Médica',
    prompt: 'Casos clínicos integrados com conduta terapêutica de primeira linha e pegadinhas clássicas',
  },
];

export const StudyAndCasesDrawer: React.FC = () => {
  const {
    showStudyDrawer,
    studyDrawerTab,
    openStudyDrawer,
    closeStudyDrawer,
    selectedDrug,
    allDrugs,
    selectDrug,
    setActiveTab,
    openAiDialogAndSynthesize,
    favoritesMap,
    toggleFavorite,
    notesMap,
    saveDrugNote,
    savedSimulations,
    loadSavedSimulation,
    deleteSavedSimulation,
    completedCaseIds,
    markCaseCompleted,
    aiStudyDecks,
    activeQuizDeckId,
    setActiveQuizDeckId,
    isGeneratingQuiz,
    quizGenerationError,
    generateStudyQuiz,
    answerAiQuestion,
    deleteAiStudyDeck,
    authUser,
    openAuthModal,
  } = usePharma();

  const currentNote = selectedDrug ? notesMap[selectedDrug.id] : undefined;
  const [noteContent, setNoteContent] = useState(currentNote?.content || '');
  const [clinicalPearls, setClinicalPearls] = useState(currentNote?.clinicalPearls || '');
  const [mastery, setMastery] = useState<StudyMasteryStatus>(currentNote?.studyMastery || 'EM_ESTUDO');

  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // AI Study Generator State
  const [demandText, setDemandText] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(4);
  const [difficulty, setDifficulty] = useState<StudyQuizDifficulty>('RESIDENCIA');
  const [contextMode, setContextMode] = useState<StudyQuizContextMode>('SELECTED_DRUG');
  const [activeAiQuestionIdx, setActiveAiQuestionIdx] = useState<number>(0);

  useEffect(() => {
    if (!selectedDrug) return;
    const existing = notesMap[selectedDrug.id];
    setNoteContent(existing?.content || '');
    setClinicalPearls(existing?.clinicalPearls || '');
    setMastery(existing?.studyMastery || 'EM_ESTUDO');
  }, [selectedDrug, notesMap]);

  const favoriteDrugs = useMemo(
    () => allDrugs.filter((d) => Boolean(favoritesMap[d.id])),
    [allDrugs, favoritesMap]
  );

  const notedDrugs = useMemo(
    () => allDrugs.filter((d) => Boolean(notesMap[d.id])),
    [allDrugs, notesMap]
  );

  const activeDeck = useMemo(
    () => aiStudyDecks.find((d) => d.id === activeQuizDeckId) ?? aiStudyDecks[0] ?? null,
    [aiStudyDecks, activeQuizDeckId]
  );

  useEffect(() => {
    setActiveAiQuestionIdx(0);
  }, [activeDeck?.id]);

  if (!showStudyDrawer) return null;

  const activeCase = CLINICAL_CASES[activeCaseIdx] ?? CLINICAL_CASES[0];
  const chosenOpt = selectedAnswers[activeCase.id];
  const isAnswered = chosenOpt !== undefined;
  const isCorrect = chosenOpt === activeCase.correctIndex;

  const activeAiQuestion = activeDeck
    ? (activeDeck.questions[activeAiQuestionIdx] ?? activeDeck.questions[0] ?? null)
    : null;
  const aiChosenOpt =
    activeDeck && activeAiQuestion
      ? activeDeck.answersByQuestionId[activeAiQuestion.id]
      : undefined;
  const isAiAnswered = aiChosenOpt !== undefined;
  const isAiCorrect = activeAiQuestion ? aiChosenOpt === activeAiQuestion.correctIndex : false;

  const deckStats = activeDeck
    ? activeDeck.questions.reduce(
        (acc, q) => {
          const picked = activeDeck.answersByQuestionId[q.id];
          if (picked !== undefined) {
            acc.answered += 1;
            if (picked === q.correctIndex) acc.correct += 1;
          }
          return acc;
        },
        { answered: 0, correct: 0 }
      )
    : { answered: 0, correct: 0 };

  const matchedCatalogDrug = activeAiQuestion?.relatedDrugName
    ? allDrugs.find((d) => {
        const target = activeAiQuestion.relatedDrugName.toLowerCase().trim();
        const dName = d.name.toLowerCase();
        return dName === target || dName.includes(target) || target.includes(dName);
      })
    : undefined;

  const handleGenerateQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    const deck = await generateStudyQuiz({
      demand: demandText,
      questionCount,
      difficulty,
      contextMode,
    });
    if (deck) {
      setActiveAiQuestionIdx(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[var(--cyan-accent)]" />
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Estudo Clínico & Favoritos
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {authUser?.emailVerified
                  ? 'Sincronizado na sua conta privada Firestore'
                  : 'Modo local · Entre na sua conta para sincronizar na nuvem'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {!authUser?.emailVerified && (
              <button
                type="button"
                onClick={openAuthModal}
                className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-[var(--cyan-accent)]"
              >
                Conectar Nuvem
              </button>
            )}
            <button
              type="button"
              onClick={closeStudyDrawer}
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]"
              aria-label="Fechar painel de estudo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="grid grid-cols-4 gap-1 border-b border-[var(--border-subtle)] bg-[var(--bg-void)] p-1.5">
          <button
            type="button"
            onClick={() => openStudyDrawer('notes')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition ${
              studyDrawerTab === 'notes'
                ? 'bg-[var(--bg-surface)] text-[var(--cyan-accent)] shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Star className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Notas ({favoriteDrugs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => openStudyDrawer('cases')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition ${
              studyDrawerTab === 'cases'
                ? 'bg-[var(--bg-surface)] text-emerald-500 shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Casos ({completedCaseIds.length}/{CLINICAL_CASES.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => openStudyDrawer('quiz')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition ${
              studyDrawerTab === 'quiz'
                ? 'bg-[var(--bg-surface)] text-purple-400 shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Questões IA</span>
          </button>
          <button
            type="button"
            onClick={() => openStudyDrawer('simulations')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition ${
              studyDrawerTab === 'simulations'
                ? 'bg-[var(--bg-surface)] text-amber-500 shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Activity className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Simul. ({savedSimulations.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-xs">
          {studyDrawerTab === 'notes' && (
            <>
              {selectedDrug && (
                <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--cyan-accent)]">
                        Fármaco Selecionado
                      </span>
                      <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {selectedDrug.name} · {selectedDrug.drugBankId}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleFavorite(selectedDrug)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                        favoritesMap[selectedDrug.id]
                          ? 'border-amber-400 bg-amber-500/20 text-amber-500'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          favoritesMap[selectedDrug.id] ? 'fill-current' : ''
                        }`}
                      />
                      <span>{favoritesMap[selectedDrug.id] ? 'Favorito' : 'Favoritar'}</span>
                    </button>
                  </div>

                  {/* Mastery Selector */}
                  <div className="flex flex-wrap gap-1.5">
                    {MASTERY_LABELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMastery(m.id)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                          mastery === m.id
                            ? m.colorClass
                            : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                      Anotações de Aula / Plantão / Residência
                    </label>
                    <textarea
                      rows={4}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Resuma dose clínica, ajustes na DRC/hepatopatia e diferenciais..."
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                      Pérolas Clínicas / Pegadinhas de Prova
                    </label>
                    <input
                      type="text"
                      value={clinicalPearls}
                      onChange={(e) => setClinicalPearls(e.target.value)}
                      placeholder="Ex: Exige monitorização de QTc e interação CYP3A4..."
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void saveDrugNote(selectedDrug, noteContent, clinicalPearls, mastery)
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--cyan-accent)] py-2 text-xs font-bold text-[#07111C] transition hover:brightness-110"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Salvar Anotação de {selectedDrug.name}</span>
                  </button>
                </div>
              )}

              {/* Favorites List */}
              <div className="space-y-2">
                <h4 className="font-display text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                  Fármacos Favoritos ({favoriteDrugs.length})
                </h4>
                {favoriteDrugs.length === 0 ? (
                  <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3 text-[var(--text-muted)]">
                    Toque no ícone de estrela em qualquer fármaco para fixá-lo na sua lista de
                    revisão rápida.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {favoriteDrugs.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            selectDrug(d);
                            setActiveTab('simulator');
                            closeStudyDrawer();
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate font-bold text-[var(--cyan-accent)]">{d.name}</p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {d.drugClass} · {d.drugBankId}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleFavorite(d)}
                          className="p-1 text-amber-500"
                          title="Remover favorito"
                        >
                          <Star className="h-4 w-4 fill-current" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Noted Drugs Summary */}
              {notedDrugs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-display text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                    Fármacos com Anotações ({notedDrugs.length})
                  </h4>
                  <div className="space-y-1.5">
                    {notedDrugs.map((d) => {
                      const n = notesMap[d.id];
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => selectDrug(d)}
                          className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-left hover:border-[var(--cyan-accent)]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[var(--text-primary)]">
                              {d.name}
                            </p>
                            <p className="truncate text-[11px] text-[var(--text-muted)]">
                              {n.clinicalPearls || n.content || 'Anotação salva'}
                            </p>
                          </div>
                          <span className="shrink-0 text-[10px] font-bold text-[var(--cyan-accent)]">
                            {n.studyMastery.replace('_', ' ')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {studyDrawerTab === 'cases' && (
            <div className="space-y-3">
              {/* Case Selector Chips */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {CLINICAL_CASES.map((c, idx) => {
                  const done = completedCaseIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveCaseIdx(idx)}
                      className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                        idx === activeCaseIdx
                          ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                          : done
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                      }`}
                    >
                      Caso {idx + 1} {done ? '✓' : ''}
                    </button>
                  );
                })}
              </div>

              {/* Active Case Card */}
              <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-500">
                    {activeCase.specialty}
                  </span>
                  <h3 className="font-display mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                    {activeCase.title}
                  </h3>
                </div>

                <p className="leading-relaxed text-[var(--text-primary)]">{activeCase.vignette}</p>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3 font-semibold text-[var(--cyan-accent)]">
                  {activeCase.question}
                </div>

                <div className="space-y-2">
                  {activeCase.options.map((opt, idx) => {
                    const picked = chosenOpt === idx;
                    const right = idx === activeCase.correctIndex;
                    let cls =
                      'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--cyan-accent)]';
                    if (isAnswered) {
                      if (right) {
                        cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500 font-semibold';
                      } else if (picked && !right) {
                        cls = 'border-red-500 bg-red-500/15 text-red-500';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedAnswers((prev) => ({ ...prev, [activeCase.id]: idx }));
                          if (idx === activeCase.correctIndex) {
                            void markCaseCompleted(activeCase.id);
                          }
                        }}
                        className={`w-full rounded-xl border p-2.5 text-left text-xs transition ${cls}`}
                      >
                        <span className="font-mono-code mr-2 font-bold">
                          {String.fromCharCode(65 + idx)})
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`space-y-2 rounded-xl border p-3 ${
                      isCorrect
                        ? 'border-emerald-500/45 bg-emerald-500/10'
                        : 'border-amber-500/45 bg-amber-500/10'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2
                        className={`h-4 w-4 ${isCorrect ? 'text-emerald-500' : 'text-amber-500'}`}
                      />
                      <span className={isCorrect ? 'text-emerald-500' : 'text-amber-500'}>
                        {isCorrect ? 'Raciocínio Correto!' : 'Comentário do Preceptor:'}
                      </span>
                    </div>
                    <p className="leading-relaxed text-[var(--text-primary)]">
                      {activeCase.rationale}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const drug = allDrugs.find((d) => d.id === activeCase.drugId);
                    if (drug) {
                      selectDrug(drug);
                      setActiveTab('cells');
                      closeStudyDrawer();
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2 text-xs font-bold text-[var(--cyan-accent)] hover:bg-cyan-500/25"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>Simular Fármaco do Caso em Células Alvo</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => openStudyDrawer('quiz')}
                className="flex w-full items-center justify-between rounded-xl border border-purple-500/35 bg-purple-500/10 px-3.5 py-2.5 text-left transition hover:border-purple-400"
              >
                <div>
                  <p className="font-bold text-purple-400">Gerar Questões com IA Sob Demanda</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Crie questões inéditas sobre sua prova, dúvida, favoritos ou fármaco atual.
                  </p>
                </div>
                <Sparkles className="h-4 w-4 shrink-0 text-purple-400" />
              </button>
            </div>
          )}

          {studyDrawerTab === 'quiz' && (
            <div className="space-y-4">
              {/* Demand Composer Form */}
              <form
                onSubmit={(e) => void handleGenerateQuestions(e)}
                className="space-y-3 rounded-2xl border border-purple-500/35 bg-[var(--bg-surface-2)] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wide text-purple-400">
                      Estudo Dirigido com Gemini AI
                    </span>
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      Gerar Perguntas com Base na Sua Demanda
                    </h3>
                  </div>
                  <Sparkles className="h-4 w-4 shrink-0 text-purple-400" />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    O que você quer treinar ou revisar agora?
                  </label>
                  <textarea
                    rows={3}
                    value={demandText}
                    onChange={(e) => setDemandText(e.target.value)}
                    placeholder="Ex: Preciso treinar interações CYP3A4 com rifampicina e anticoagulantes na UTI, ou diferenciais de beta-lactâmicos..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-purple-400 focus:outline-none"
                  />
                </div>

                {/* Quick Demand Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_DEMAND_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDemandText(preset.prompt)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2 py-1 text-[10px] font-semibold text-[var(--text-muted)] transition hover:border-purple-400 hover:text-purple-400"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>

                {/* User Context Binding */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-[var(--text-muted)]">
                    Vincular contexto da sua conta / simulador:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setContextMode('SELECTED_DRUG')}
                      className={`truncate rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition ${
                        contextMode === 'SELECTED_DRUG'
                          ? 'border-[var(--cyan-accent)] bg-cyan-500/15 text-[var(--cyan-accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                      }`}
                    >
                      Ativo: {selectedDrug?.name || 'Nenhum'}
                    </button>
                    <button
                      type="button"
                      disabled={favoriteDrugs.length === 0}
                      onClick={() => setContextMode('FAVORITES')}
                      className={`truncate rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition disabled:opacity-45 ${
                        contextMode === 'FAVORITES'
                          ? 'border-amber-400 bg-amber-500/15 text-amber-400'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                      }`}
                    >
                      Favoritos ({favoriteDrugs.length})
                    </button>
                    <button
                      type="button"
                      disabled={notedDrugs.length === 0}
                      onClick={() => setContextMode('TO_REVIEW')}
                      className={`truncate rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition disabled:opacity-45 ${
                        contextMode === 'TO_REVIEW'
                          ? 'border-emerald-400 bg-emerald-500/15 text-emerald-400'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                      }`}
                    >
                      Minhas Notas ({notedDrugs.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setContextMode('NONE')}
                      className={`truncate rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition ${
                        contextMode === 'NONE'
                          ? 'border-purple-400 bg-purple-500/15 text-purple-400'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                      }`}
                    >
                      Tema Livre (Geral)
                    </button>
                  </div>
                </div>

                {/* Difficulty & Count */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Nível
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'GRADUACAO', label: 'Grad.' },
                          { id: 'RESIDENCIA', label: 'Resid.' },
                          { id: 'AVANCADO', label: 'Avanç.' },
                        ] as { id: StudyQuizDifficulty; label: string }[]
                      ).map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setDifficulty(lvl.id)}
                          className={`rounded-lg border py-1 text-[10px] font-bold transition ${
                            difficulty === lvl.id
                              ? 'border-purple-400 bg-purple-500/20 text-purple-300'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Questões
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {[3, 5, 8].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setQuestionCount(n)}
                          className={`font-mono-code rounded-lg border py-1 text-[11px] font-bold transition ${
                            questionCount === n
                              ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {quizGenerationError && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/15 p-2.5 text-[11px] text-red-400">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{quizGenerationError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    isGeneratingQuiz ||
                    (demandText.trim().length < 3 && contextMode === 'NONE')
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-500 py-2.5 text-xs font-bold text-white shadow transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isGeneratingQuiz ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Gerando questões inéditas via Gemini AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Gerar {questionCount} Perguntas de Estudo</span>
                    </>
                  )}
                </button>
              </form>

              {/* Saved Generated Decks Switcher */}
              {aiStudyDecks.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                      Simulados Gerados ({aiStudyDecks.length})
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      Salvos neste dispositivo
                    </span>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {aiStudyDecks.map((deck) => {
                      const isActive = activeDeck?.id === deck.id;
                      const answered = Object.keys(deck.answersByQuestionId).length;
                      return (
                        <div
                          key={deck.id}
                          className={`flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] transition ${
                            isActive
                              ? 'border-purple-400 bg-purple-500/15 text-purple-300'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setActiveQuizDeckId(deck.id)}
                            className="max-w-[165px] truncate font-bold"
                            title={deck.deckTitle}
                          >
                            {deck.deckTitle} ({answered}/{deck.questions.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteAiStudyDeck(deck.id)}
                            className="rounded p-0.5 text-[var(--text-muted)] hover:text-red-400"
                            title="Excluir simulado"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active AI Quiz Deck */}
              {activeDeck && activeAiQuestion ? (
                <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {activeDeck.deckTitle}
                      </h4>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {activeDeck.studyFocusSummary}
                      </p>
                    </div>
                    <span className="font-mono-code shrink-0 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
                      {deckStats.correct}/{activeDeck.questions.length}
                    </span>
                  </div>

                  {/* Question Number Chips */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {activeDeck.questions.map((q, idx) => {
                      const picked = activeDeck.answersByQuestionId[q.id];
                      const answeredQ = picked !== undefined;
                      const rightQ = picked === q.correctIndex;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setActiveAiQuestionIdx(idx)}
                          className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                            idx === activeAiQuestionIdx
                              ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                              : answeredQ
                                ? rightQ
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                                  : 'border-red-500/40 bg-red-500/15 text-red-400'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-void)] text-[var(--text-muted)]'
                          }`}
                        >
                          Q{idx + 1} {answeredQ ? (rightQ ? '✓' : '✗') : ''}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Question Card */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-300">
                        {activeAiQuestion.specialty}
                      </span>
                      <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                        {activeAiQuestion.difficultyLabel}
                      </span>
                      {activeAiQuestion.relatedDrugName && (
                        <span className="rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-[var(--cyan-accent)]">
                          {activeAiQuestion.relatedDrugName}
                        </span>
                      )}
                    </div>

                    {activeAiQuestion.vignette && (
                      <p className="leading-relaxed text-[var(--text-primary)]">
                        {activeAiQuestion.vignette}
                      </p>
                    )}

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3 font-semibold text-[var(--cyan-accent)]">
                      {activeAiQuestion.question}
                    </div>

                    <div className="space-y-2">
                      {activeAiQuestion.options.map((opt, idx) => {
                        const picked = aiChosenOpt === idx;
                        const right = idx === activeAiQuestion.correctIndex;
                        let cls =
                          'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-purple-400';
                        if (isAiAnswered) {
                          if (right) {
                            cls =
                              'border-emerald-500 bg-emerald-500/15 text-emerald-500 font-semibold';
                          } else if (picked && !right) {
                            cls = 'border-red-500 bg-red-500/15 text-red-500';
                          }
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              answerAiQuestion(activeDeck.id, activeAiQuestion.id, idx)
                            }
                            className={`w-full rounded-xl border p-2.5 text-left text-xs transition ${cls}`}
                          >
                            <span className="font-mono-code mr-2 font-bold">
                              {String.fromCharCode(65 + idx)})
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {isAiAnswered && (
                      <div
                        className={`space-y-2 rounded-xl border p-3 ${
                          isAiCorrect
                            ? 'border-emerald-500/45 bg-emerald-500/10'
                            : 'border-amber-500/45 bg-amber-500/10'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold">
                          <CheckCircle2
                            className={`h-4 w-4 ${
                              isAiCorrect ? 'text-emerald-500' : 'text-amber-500'
                            }`}
                          />
                          <span className={isAiCorrect ? 'text-emerald-500' : 'text-amber-500'}>
                            {isAiCorrect
                              ? 'Resposta Correta!'
                              : `Gabarito: Alternativa ${String.fromCharCode(
                                  65 + activeAiQuestion.correctIndex
                                )}`}
                          </span>
                        </div>
                        <p className="leading-relaxed text-[var(--text-primary)]">
                          {activeAiQuestion.rationale}
                        </p>
                        {activeAiQuestion.clinicalPearl && (
                          <div className="rounded-lg border border-amber-500/30 bg-[var(--bg-void)]/70 px-2.5 py-2 text-[11px]">
                            <span className="font-bold text-amber-400">Pérola Clínica: </span>
                            <span className="text-[var(--text-primary)]">
                              {activeAiQuestion.clinicalPearl}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Navigation + Simulator Link */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        disabled={activeAiQuestionIdx === 0}
                        onClick={() => setActiveAiQuestionIdx((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] disabled:opacity-40"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        <span>Anterior</span>
                      </button>

                      {matchedCatalogDrug ? (
                        <button
                          type="button"
                          onClick={() => {
                            selectDrug(matchedCatalogDrug);
                            setActiveTab('cells');
                            closeStudyDrawer();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-bold text-[var(--cyan-accent)] hover:bg-cyan-500/25"
                        >
                          <PlayCircle className="h-3.5 w-3.5" />
                          <span className="truncate max-w-[150px]">
                            Simular {matchedCatalogDrug.name}
                          </span>
                        </button>
                      ) : activeAiQuestion.relatedDrugName ? (
                        <button
                          type="button"
                          onClick={() => {
                            openAiDialogAndSynthesize(activeAiQuestion.relatedDrugName);
                            closeStudyDrawer();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-400 hover:bg-emerald-500/25"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span className="truncate max-w-[150px]">
                            + IA: {activeAiQuestion.relatedDrugName}
                          </span>
                        </button>
                      ) : null}

                      <button
                        type="button"
                        disabled={activeAiQuestionIdx >= activeDeck.questions.length - 1}
                        onClick={() =>
                          setActiveAiQuestionIdx((i) =>
                            Math.min(activeDeck.questions.length - 1, i + 1)
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] disabled:opacity-40"
                      >
                        <span>Próxima</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-4 text-center text-[var(--text-muted)]">
                  Escolha um tema rápido ou descreva sua demanda acima para gerar questões
                  comentadas de farmacologia clínica em segundos.
                </div>
              )}
            </div>
          )}

          {studyDrawerTab === 'simulations' && (
            <div className="space-y-2.5">
              <p className="text-[var(--text-muted)]">
                Salve cenários PK (dose única, múltiplas doses e co-administração) na aba{' '}
                <strong>Corpo PK</strong> para reabrir instantaneamente em revisões ou discussões
                clínicas.
              </p>

              {savedSimulations.length === 0 ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-4 text-[var(--text-muted)]">
                  Nenhuma simulação salva ainda. Use o botão <strong>Salvar Simulação</strong> no
                  Simulador PK para registrar seu primeiro cenário.
                </div>
              ) : (
                <div className="space-y-2">
                  {savedSimulations.map((sim) => (
                    <div
                      key={sim.simId}
                      className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold text-[var(--cyan-accent)]">
                            {sim.title}
                          </p>
                          <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
                            {sim.drugName} · Dose {sim.doseFactor.toFixed(1)}x ·{' '}
                            {sim.multiDose ? `Múltipla q${sim.intervalHours}h` : 'Dose Única'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteSavedSimulation(sim.simId)}
                          className="rounded-lg p-1 text-red-400 hover:bg-red-500/15"
                          title="Excluir simulação"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {sim.clinicalNote && (
                        <p className="text-[11px] text-[var(--text-primary)]">{sim.clinicalNote}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => loadSavedSimulation(sim)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cyan-accent)] px-3 py-1.5 text-[11px] font-bold text-[#07111C]"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        <span>Carregar no Corpo PK</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
