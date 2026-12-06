import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { SEED_DRUGS, sortCatalogDrugs } from '../data/catalog';
import { buildExclusiveSimulationFromDrug } from '../data/mechanisms/mechanismVisualProfile';
import {
  auth,
  deleteCustomDrugFromCloud,
  deleteSimulationFromCloud,
  ensureUserAccountDocs,
  loadUserCloudBundle,
  saveCustomDrugToCloud,
  saveDrugNoteInCloud,
  saveSimulationInCloud,
  setFavoriteInCloud,
  updateCustomDrugSimulationInCloud,
  updateUserProfileInCloud,
} from '../services/firebase';
import {
  resolveArea,
  resolveCellType,
  resolveOrgan,
  resolveSubtype,
  type AiAddUiState,
  type AiStudyDeck,
  type AntimicrobialSubtypeId,
  type CustomMolecularSimulation,
  type DrugEntity,
  type DrugFavoriteItem,
  type DrugNoteItem,
  type MainDestinationId,
  type SavedSimulationItem,
  type StudyMasteryStatus,
  type StudyQuizContextMode,
  type StudyQuizDifficulty,
  type TargetCellTypeId,
  type TherapeuticAreaId,
  type UserProfileData,
  type VirtualOrganId,
} from '../types/pharma';

const CUSTOM_DRUGS_STORAGE_KEY = 'pharmasim_custom_drugs_v1';
const FAVORITES_STORAGE_KEY = 'pharmasim_favorites_v1';
const NOTES_STORAGE_KEY = 'pharmasim_notes_v1';
const SIMULATIONS_STORAGE_KEY = 'pharmasim_sims_v1';
const COMPLETED_CASES_KEY = 'pharmasim_cases_v1';
const AI_QUIZZES_STORAGE_KEY = 'pharmasim_ai_quizzes_v1';
const THEME_STORAGE_KEY = 'pharmasim_theme_v1';
export const MAX_CUSTOM_DRUGS = 1000;

export type StudyDrawerTab = 'notes' | 'cases' | 'quiz' | 'simulations';

export interface ManualDrugInput {
  name: string;
  drugBankId?: string;
  molecularFormula?: string;
  drugClass: string;
  therapeuticArea: TherapeuticAreaId;
  antimicrobialSubtype: AntimicrobialSubtypeId;
  primaryOrgan: VirtualOrganId;
  targetCellType: TargetCellTypeId;
  route: string;
  bioavailabilityPercent: number;
  tmaxHours: number;
  halfLifeHours: number;
  vdLiters: number;
  proteinBindingPercent: number;
  clearanceRoute: string;
  molecularTarget: string;
  mechanismOfAction: string;
  chemicalReaction: string;
  cellularEffect: string;
  cellStep1: string;
  cellStep2: string;
  cellStep3: string;
  phase1Pathway: string;
  phase1Reaction: string;
  phase2Pathway: string;
  phase2Reaction: string;
  cypRole: string;
  activeMetabolites: string;
  biliaryRenalSplit: string;
  clinicalIndications: string;
  interactionsAndToxicity: string;
}

interface PharmaContextValue {
  activeTab: MainDestinationId;
  setActiveTab: (tab: MainDestinationId) => void;
  allDrugs: DrugEntity[];
  filteredDrugs: DrugEntity[];
  selectedDrug: DrugEntity | null;
  selectedOrgan: VirtualOrganId;
  selectedCellType: TargetCellTypeId;
  pkTimeHours: number;
  isPkPlaying: boolean;
  doseFactor: number;
  multiDose: boolean;
  intervalHours: number;
  coadministeredDrugId: string;
  searchQuery: string;
  areaFilter: TherapeuticAreaId | null;
  antimicrobialFilter: AntimicrobialSubtypeId | null;
  isDarkTheme: boolean;
  showAiDialog: boolean;
  aiPrefillQuery: string;
  aiUiState: AiAddUiState;
  toastMessage: string | null;
  // Auth & Cloud State
  authUser: User | null;
  authReady: boolean;
  userProfile: UserProfileData | null;
  showAuthModal: boolean;
  showStudyDrawer: boolean;
  studyDrawerTab: StudyDrawerTab;
  favoritesMap: Record<string, DrugFavoriteItem>;
  notesMap: Record<string, DrugNoteItem>;
  savedSimulations: SavedSimulationItem[];
  completedCaseIds: string[];
  customDrugsCount: number;
  favoritesCount: number;
  notesCount: number;
  savedSimulationsCount: number;
  generatingSimulationId: string | null;
  aiStudyDecks: AiStudyDeck[];
  activeQuizDeckId: string | null;
  isGeneratingQuiz: boolean;
  quizGenerationError: string | null;
  // Actions
  selectDrug: (drug: DrugEntity) => void;
  selectOrgan: (organ: VirtualOrganId) => void;
  selectCellType: (cellType: TargetCellTypeId) => void;
  setPkTimeHours: (hours: number) => void;
  togglePkPlay: () => void;
  setDoseFactor: (factor: number) => void;
  setMultiDose: (enabled: boolean) => void;
  setIntervalHours: (hours: number) => void;
  setCoadministeredDrugId: (drugId: string) => void;
  setSearchQuery: (q: string) => void;
  setAreaFilter: (area: TherapeuticAreaId | null) => void;
  setAntimicrobialFilter: (sub: AntimicrobialSubtypeId | null) => void;
  toggleTheme: () => void;
  openAiDialog: (prefill?: string) => void;
  openAiDialogAndSynthesize: (query: string) => void;
  closeAiDialog: () => void;
  addDrugWithAi: (query: string) => Promise<void>;
  addManualDrug: (input: ManualDrugInput, generateAiAnimation: boolean) => Promise<DrugEntity>;
  generateExclusiveSimulationForDrug: (drug: DrugEntity, forceRegenerate?: boolean) => Promise<void>;
  deleteCustomDrug: (drug: DrugEntity) => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  openStudyDrawer: (tab?: StudyDrawerTab) => void;
  closeStudyDrawer: () => void;
  updateStudyProfile: (
    updates: Partial<Pick<UserProfileData, 'displayName' | 'studyRole' | 'preferredTheme'>>
  ) => Promise<void>;
  toggleFavorite: (drug: DrugEntity) => Promise<void>;
  saveDrugNote: (
    drug: DrugEntity,
    content: string,
    clinicalPearls: string,
    studyMastery: StudyMasteryStatus
  ) => Promise<void>;
  saveCurrentSimulation: (
    title: string,
    coadministeredId: string,
    clinicalNote: string
  ) => Promise<void>;
  loadSavedSimulation: (sim: SavedSimulationItem) => void;
  deleteSavedSimulation: (simId: string) => Promise<void>;
  markCaseCompleted: (caseId: string) => Promise<void>;
  setActiveQuizDeckId: (deckId: string | null) => void;
  generateStudyQuiz: (params: {
    demand: string;
    questionCount: number;
    difficulty: StudyQuizDifficulty;
    contextMode: StudyQuizContextMode;
  }) => Promise<AiStudyDeck | null>;
  answerAiQuestion: (deckId: string, questionId: string, selectedOptionIndex: number) => void;
  deleteAiStudyDeck: (deckId: string) => void;
  showToast: (msg: string) => void;
}

const PharmaContext = createContext<PharmaContextValue | null>(null);

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadStoredTheme(): boolean {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    return raw === null ? false : raw === 'dark';
  } catch {
    return false;
  }
}

export const PharmaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<MainDestinationId>('home');
  const [customDrugs, setCustomDrugs] = useState<DrugEntity[]>(() =>
    loadJsonStorage<DrugEntity[]>(CUSTOM_DRUGS_STORAGE_KEY, [])
  );
  const [favoritesMap, setFavoritesMap] = useState<Record<string, DrugFavoriteItem>>(() =>
    loadJsonStorage<Record<string, DrugFavoriteItem>>(FAVORITES_STORAGE_KEY, {})
  );
  const [notesMap, setNotesMap] = useState<Record<string, DrugNoteItem>>(() =>
    loadJsonStorage<Record<string, DrugNoteItem>>(NOTES_STORAGE_KEY, {})
  );
  const [savedSimulations, setSavedSimulations] = useState<SavedSimulationItem[]>(() =>
    loadJsonStorage<SavedSimulationItem[]>(SIMULATIONS_STORAGE_KEY, [])
  );
  const [completedCaseIds, setCompletedCaseIds] = useState<string[]>(() =>
    loadJsonStorage<string[]>(COMPLETED_CASES_KEY, [])
  );
  const [aiStudyDecks, setAiStudyDecks] = useState<AiStudyDeck[]>(() =>
    loadJsonStorage<AiStudyDeck[]>(AI_QUIZZES_STORAGE_KEY, [])
  );
  const [activeQuizDeckId, setActiveQuizDeckId] = useState<string | null>(() => {
    const initial = loadJsonStorage<AiStudyDeck[]>(AI_QUIZZES_STORAGE_KEY, []);
    return initial[0]?.id ?? null;
  });
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState<boolean>(false);
  const [quizGenerationError, setQuizGenerationError] = useState<string | null>(null);

  const [selectedDrugId, setSelectedDrugId] = useState<string>('pretomanid');
  const [selectedOrgan, setSelectedOrgan] = useState<VirtualOrganId>('PULMAO');
  const [selectedCellType, setSelectedCellType] = useState<TargetCellTypeId>('BACTERIA');

  const [pkTimeHours, setPkTimeHoursState] = useState<number>(4.5);
  const [isPkPlaying, setIsPkPlaying] = useState<boolean>(true);
  const [doseFactor, setDoseFactorState] = useState<number>(1.0);
  const [multiDose, setMultiDose] = useState<boolean>(false);
  const [intervalHours, setIntervalHours] = useState<number>(12);
  const [coadministeredDrugId, setCoadministeredDrugId] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [areaFilter, setAreaFilterState] = useState<TherapeuticAreaId | null>(null);
  const [antimicrobialFilter, setAntimicrobialFilterState] = useState<AntimicrobialSubtypeId | null>(null);

  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(loadStoredTheme);
  const [showAiDialog, setShowAiDialog] = useState<boolean>(false);
  const [aiPrefillQuery, setAiPrefillQuery] = useState<string>('');
  const [aiUiState, setAiUiState] = useState<AiAddUiState>({ status: 'IDLE' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auth & Cloud State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showStudyDrawer, setShowStudyDrawer] = useState<boolean>(false);
  const [studyDrawerTab, setStudyDrawerTab] = useState<StudyDrawerTab>('notes');

  const [generatingSimulationId, setGeneratingSimulationId] = useState<string | null>(null);
  const autoAttemptedSimRef = useRef<Set<string>>(new Set());

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  // Sync html.dark & theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDarkTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDarkTheme ? 'dark' : 'light');
    } catch {
      // ignore
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDarkTheme ? '#07111C' : '#F4F7FA');
    }
  }, [isDarkTheme]);

  // Persist local caches
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_DRUGS_STORAGE_KEY, JSON.stringify(customDrugs));
    } catch {
      // ignore
    }
  }, [customDrugs]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoritesMap));
    } catch {
      // ignore
    }
  }, [favoritesMap]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notesMap));
    } catch {
      // ignore
    }
  }, [notesMap]);

  useEffect(() => {
    try {
      localStorage.setItem(SIMULATIONS_STORAGE_KEY, JSON.stringify(savedSimulations));
    } catch {
      // ignore
    }
  }, [savedSimulations]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_CASES_KEY, JSON.stringify(completedCaseIds));
    } catch {
      // ignore
    }
  }, [completedCaseIds]);

  useEffect(() => {
    try {
      localStorage.setItem(AI_QUIZZES_STORAGE_KEY, JSON.stringify(aiStudyDecks));
    } catch {
      // ignore
    }
  }, [aiStudyDecks]);

  // Firebase Auth listener + cloud hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);

      if (!user) {
        setUserProfile(null);
        return;
      }
      if (!user.emailVerified) {
        setUserProfile({
          ownerId: user.uid,
          displayName: user.displayName || user.email?.split('@')[0] || 'Estudante',
          studyRole: 'ESTUDANTE',
          preferredTheme: isDarkTheme ? 'dark' : 'light',
          completedCaseIds: [],
        });
        return;
      }

      void (async () => {
        try {
          const prof = await ensureUserAccountDocs(user, isDarkTheme ? 'dark' : 'light');
          if (prof) {
            setUserProfile(prof);
            if (Array.isArray(prof.completedCaseIds) && prof.completedCaseIds.length > 0) {
              setCompletedCaseIds((prev) =>
                Array.from(new Set([...prev, ...prof.completedCaseIds]))
              );
            }
          }
          const bundle = await loadUserCloudBundle(user.uid);
          if (bundle.customDrugs.length > 0) {
            setCustomDrugs((prev) => {
              const byId = new Map<string, DrugEntity>();
              prev.forEach((d) => byId.set(d.id, d));
              bundle.customDrugs.forEach((d) => byId.set(d.id, d));
              return Array.from(byId.values());
            });
          }
          if (Object.keys(bundle.favorites).length > 0) {
            setFavoritesMap((prev) => ({ ...prev, ...bundle.favorites }));
          }
          if (Object.keys(bundle.notes).length > 0) {
            setNotesMap((prev) => ({ ...prev, ...bundle.notes }));
          }
          if (bundle.simulations.length > 0) {
            setSavedSimulations((prev) => {
              const byId = new Map<string, SavedSimulationItem>();
              prev.forEach((s) => byId.set(s.simId, s));
              bundle.simulations.forEach((s) => byId.set(s.simId, s));
              return Array.from(byId.values());
            });
          }
        } catch (err) {
          console.error('Erro ao carregar dados do Firestore:', err);
        }
      })();
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // PK playback timer
  useEffect(() => {
    if (!isPkPlaying || activeTab !== 'simulator') return;
    const id = window.setInterval(() => {
      setPkTimeHoursState((prev) => {
        const next = prev + 0.18;
        return next > 24 ? 0 : next;
      });
    }, 90);
    return () => window.clearInterval(id);
  }, [isPkPlaying, activeTab]);

  // Auto-dismiss toasts
  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const allDrugs = useMemo(() => {
    return sortCatalogDrugs([...SEED_DRUGS, ...customDrugs]);
  }, [customDrugs]);

  const selectedDrug = useMemo(() => {
    return allDrugs.find((d) => d.id === selectedDrugId) ?? allDrugs[0] ?? null;
  }, [allDrugs, selectedDrugId]);

  const filteredDrugs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDrugs.filter((drug) => {
      const areaOk = areaFilter === null || resolveArea(drug).id === areaFilter;
      const subOk = antimicrobialFilter === null || resolveSubtype(drug).id === antimicrobialFilter;
      const queryOk =
        !q ||
        drug.name.toLowerCase().includes(q) ||
        drug.drugClass.toLowerCase().includes(q) ||
        drug.drugBankId.toLowerCase().includes(q) ||
        drug.molecularTarget.toLowerCase().includes(q) ||
        drug.cypRole.toLowerCase().includes(q);
      return areaOk && subOk && queryOk;
    });
  }, [allDrugs, searchQuery, areaFilter, antimicrobialFilter]);

  const selectDrug = useCallback((drug: DrugEntity) => {
    setSelectedDrugId(drug.id);
    setSelectedOrgan(resolveOrgan(drug).id);
    setSelectedCellType(resolveCellType(drug).id);
    setPkTimeHoursState(Math.min(22, Math.max(0.5, drug.tmaxHours)));
  }, []);

  const setPkTimeHours = useCallback((hours: number) => {
    setIsPkPlaying(false);
    setPkTimeHoursState(Math.min(24, Math.max(0, hours)));
  }, []);

  const togglePkPlay = useCallback(() => {
    setIsPkPlaying((prev) => !prev);
  }, []);

  const setDoseFactor = useCallback((factor: number) => {
    setDoseFactorState(Math.min(2.0, Math.max(0.5, factor)));
  }, []);

  const setAreaFilter = useCallback((area: TherapeuticAreaId | null) => {
    setAreaFilterState(area);
    if (area !== 'ANTIMICROBIANOS') {
      setAntimicrobialFilterState(null);
    }
  }, []);

  const setAntimicrobialFilter = useCallback((sub: AntimicrobialSubtypeId | null) => {
    setAntimicrobialFilterState(sub);
    if (sub !== null) {
      setAreaFilterState('ANTIMICROBIANOS');
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDarkTheme((prev) => {
      const next = !prev;
      if (authUser?.emailVerified) {
        void updateUserProfileInCloud(authUser.uid, {
          preferredTheme: next ? 'dark' : 'light',
        }).catch(() => undefined);
      }
      return next;
    });
  }, [authUser]);

  const openAiDialog = useCallback((prefill = '') => {
    setAiPrefillQuery(prefill.trim());
    setAiUiState({ status: 'IDLE' });
    setShowAiDialog(true);
  }, []);

  const syncCustomDrugToCloudIfVerified = useCallback(
    async (drug: DrugEntity) => {
      if (!authUser) return;
      if (!authUser.emailVerified) {
        showToast(
          `${drug.name} salvo localmente. Confirme seu e-mail ou vincule o Google em Conta & Segurança para sincronizar na nuvem.`
        );
        return;
      }
      try {
        await saveCustomDrugToCloud(authUser.uid, drug);
      } catch (firstErr) {
        try {
          await authUser.getIdToken(true);
          await saveCustomDrugToCloud(authUser.uid, drug);
        } catch (err) {
          console.error('Erro ao salvar fármaco no Firestore:', firstErr, err);
          showToast(
            `${drug.name} salvo neste dispositivo, mas não foi possível sincronizar na nuvem (verifique sua sessão em Conta & Segurança).`
          );
        }
      }
    },
    [authUser, showToast]
  );

  const addDrugWithAi = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      if (customDrugs.length >= MAX_CUSTOM_DRUGS) {
        setAiUiState({
          status: 'ERROR',
          message: `Limite máximo de ${MAX_CUSTOM_DRUGS} fármacos personalizados atingido. Remova um fármaco personalizado antes de adicionar outro.`,
        });
        return;
      }
      setAiUiState({ status: 'LOOKING_UP_DRUGBANK', query: trimmed });

      try {
        const res = await fetch('/api/drugs/synthesize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: trimmed }),
        });

        if (!res.ok || !res.body) {
          let errMsg = `Erro HTTP ${res.status} ao consultar servidor.`;
          try {
            const j = (await res.json()) as { error?: string };
            if (j?.error) errMsg = j.error;
          } catch {
            // ignore
          }
          setAiUiState({ status: 'ERROR', message: errMsg });
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let completed = false;

        const processChunkBlock = (block: string) => {
          const lines = block.split('\n');
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trim());
            }
          }
          if (dataLines.length === 0) return;
          const payload = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;

          if (eventName === 'stage') {
            if (payload.stage === 'LOOKUP') {
              setAiUiState({
                status: 'LOOKING_UP_DRUGBANK',
                query: String(payload.query || trimmed),
              });
            } else if (payload.stage === 'STREAMING') {
              setAiUiState({
                status: 'STREAMING_AI',
                query: trimmed,
                bytesReceived: Number(payload.bytesReceived || 0),
                sourceBadge: String(payload.sourceBadge || 'DrugBank + Gemini AI'),
              });
            }
          } else if (eventName === 'complete' && payload.drug) {
            const added = payload.drug as DrugEntity;
            completed = true;
            setCustomDrugs((prev) => [added, ...prev.filter((d) => d.id !== added.id)]);
            selectDrug(added);
            void syncCustomDrugToCloudIfVerified(added);
            setAiUiState({ status: 'SUCCESS', drug: added });
          } else if (eventName === 'error') {
            completed = true;
            setAiUiState({
              status: 'ERROR',
              message: String(payload.error || 'Falha desconhecida ao sintetizar fármaco.'),
            });
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let sepIdx: number;
          while ((sepIdx = buffer.indexOf('\n\n')) !== -1) {
            const block = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);
            if (block.trim()) {
              processChunkBlock(block);
            }
          }
        }
        if (buffer.trim()) {
          processChunkBlock(buffer);
        }
        if (!completed) {
          setAiUiState({
            status: 'ERROR',
            message: 'A conexão SSE foi encerrada antes de concluir a extração do fármaco.',
          });
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Falha de conexão ao consultar DrugBank + Gemini. Verifique sua rede.';
        setAiUiState({ status: 'ERROR', message: msg });
      }
    },
    [customDrugs.length, selectDrug, syncCustomDrugToCloudIfVerified]
  );

  const requestSimulationFromServer = useCallback(
    async (drug: DrugEntity): Promise<{ simulation: CustomMolecularSimulation; cellBiochemSteps?: string }> => {
      try {
        const res = await fetch('/api/drugs/synthesize-simulation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ drug }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          simulation?: CustomMolecularSimulation;
          cellBiochemSteps?: string;
        };
        if (data?.simulation) {
          return {
            simulation: data.simulation,
            cellBiochemSteps: data.cellBiochemSteps,
          };
        }
      } catch {
        // fallback deterministic exclusive simulation below
      }
      return {
        simulation: buildExclusiveSimulationFromDrug(drug),
      };
    },
    []
  );

  const addManualDrug = useCallback(
    async (input: ManualDrugInput, generateAiAnimation: boolean): Promise<DrugEntity> => {
      if (customDrugs.length >= MAX_CUSTOM_DRUGS) {
        throw new Error(
          `Limite máximo de ${MAX_CUSTOM_DRUGS} fármacos personalizados atingido. Remova um fármaco personalizado antes de cadastrar outro.`
        );
      }
      const slug =
        input.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'manual';

      const steps = [input.cellStep1.trim(), input.cellStep2.trim(), input.cellStep3.trim()]
        .filter(Boolean)
        .join(' | ');

      let created: DrugEntity = {
        id: `manual_${slug}_${Date.now() % 100000}`,
        name: input.name.trim(),
        drugBankId: input.drugBankId?.trim() || 'Manual',
        molecularFormula: input.molecularFormula?.trim() || '',
        isFeaturedDocDrug: false,
        isAiGenerated: false,
        isManualCustom: true,
        therapeuticArea: input.therapeuticArea,
        antimicrobialSubtype: input.antimicrobialSubtype,
        drugClass: input.drugClass.trim() || 'Fármaco Personalizado',
        primaryOrgan: input.primaryOrgan,
        targetCellType: input.targetCellType,
        route: input.route.trim() || 'VO',
        bioavailabilityPercent: Math.max(0, Math.min(100, Math.round(input.bioavailabilityPercent))),
        tmaxHours: Math.max(0.05, input.tmaxHours),
        halfLifeHours: Math.max(0.1, input.halfLifeHours),
        vdLiters: Math.max(1, input.vdLiters),
        proteinBindingPercent: Math.max(0, Math.min(100, Math.round(input.proteinBindingPercent))),
        clearanceRoute: input.clearanceRoute.trim() || 'Hepática / Renal',
        molecularTarget: input.molecularTarget.trim() || 'Alvo molecular específico',
        mechanismOfAction: input.mechanismOfAction.trim() || 'Mecanismo farmacológico personalizado.',
        chemicalReaction: input.chemicalReaction.trim() || 'Interação fármaco-alvo específica',
        cellularEffect: input.cellularEffect.trim() || 'Resposta celular terapêutica',
        phase1Pathway: input.phase1Pathway.trim() || 'Oxidação hepática Fase I',
        phase1Reaction: input.phase1Reaction.trim() || 'Substrato CYP -> Metabólito hidroxilado',
        phase2Pathway: input.phase2Pathway.trim() || 'Conjugação polar (UGT)',
        phase2Reaction: input.phase2Reaction.trim() || 'Conjugado glicuronídeo hidrossolúvel',
        cypRole: input.cypRole.trim() || 'Substrato CYP3A4',
        activeMetabolites: input.activeMetabolites.trim() || 'Metabólitos polares',
        biliaryRenalSplit: input.biliaryRenalSplit.trim() || '50% Renal / 50% Biliar',
        clinicalIndications: input.clinicalIndications.trim() || 'Uso clínico personalizado',
        interactionsAndToxicity:
          input.interactionsAndToxicity.trim() || 'Monitorar função renal/hepática e interações CYP.',
        createdAtMillis: Date.now(),
        cellBiochemSteps: steps,
        drugBankSourceNote: 'Cadastro Manual do Usuário',
      };

      if (generateAiAnimation) {
        const res = await requestSimulationFromServer(created);
        created = {
          ...created,
          customSimulation: res.simulation,
          cellBiochemSteps: created.cellBiochemSteps || res.cellBiochemSteps || '',
        };
      } else {
        created = {
          ...created,
          customSimulation: buildExclusiveSimulationFromDrug(created),
        };
      }

      setCustomDrugs((prev) => [created, ...prev.filter((d) => d.id !== created.id)]);
      selectDrug(created);
      void syncCustomDrugToCloudIfVerified(created);
      showToast(`${created.name} salvo com simulação molecular exclusiva.`);
      return created;
    },
    [
      customDrugs.length,
      requestSimulationFromServer,
      selectDrug,
      showToast,
      syncCustomDrugToCloudIfVerified,
    ]
  );

  const generateExclusiveSimulationForDrug = useCallback(
    async (drug: DrugEntity, forceRegenerate = false) => {
      if (!forceRegenerate && autoAttemptedSimRef.current.has(drug.id)) {
        return;
      }
      autoAttemptedSimRef.current.add(drug.id);
      setGeneratingSimulationId(drug.id);

      try {
        const { simulation, cellBiochemSteps } = await requestSimulationFromServer(drug);
        const updatedDrug: DrugEntity = {
          ...drug,
          customSimulation: simulation,
          cellBiochemSteps: cellBiochemSteps || drug.cellBiochemSteps,
        };

        setCustomDrugs((prev) => {
          const exists = prev.some((d) => d.id === drug.id);
          if (!exists) return [updatedDrug, ...prev];
          return prev.map((d) => (d.id === drug.id ? updatedDrug : d));
        });

        if (authUser?.emailVerified) {
          await updateCustomDrugSimulationInCloud(
            authUser.uid,
            updatedDrug,
            simulation,
            updatedDrug.cellBiochemSteps
          );
        }

        if (forceRegenerate) {
          showToast(`Nova simulação molecular exclusiva gerada para ${drug.name}.`);
        }
      } catch (err) {
        console.error('Falha ao atualizar simulação exclusiva:', err);
        if (forceRegenerate) {
          showToast('Não foi possível contatar a IA; aplicada simulação estrutural local.');
        }
      } finally {
        setGeneratingSimulationId((cur) => (cur === drug.id ? null : cur));
      }
    },
    [authUser, requestSimulationFromServer, showToast]
  );

  const openAiDialogAndSynthesize = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      setAiPrefillQuery(trimmed);
      setShowAiDialog(true);
      if (trimmed) {
        void addDrugWithAi(trimmed);
      } else {
        setAiUiState({ status: 'IDLE' });
      }
    },
    [addDrugWithAi]
  );

  const closeAiDialog = useCallback(() => {
    setShowAiDialog(false);
  }, []);

  const deleteCustomDrug = useCallback(
    (drug: DrugEntity) => {
      if (!drug.isAiGenerated && !drug.isManualCustom) return;
      setCustomDrugs((prev) => prev.filter((d) => d.id !== drug.id));
      if (selectedDrugId === drug.id) {
        setSelectedDrugId('pretomanid');
      }
      if (authUser?.emailVerified) {
        void deleteCustomDrugFromCloud(authUser.uid, drug.id).catch((err) => {
          console.error('Erro ao excluir fármaco no Firestore:', err);
        });
      }
      showToast(`${drug.name} removido do catálogo.`);
    },
    [authUser, selectedDrugId, showToast]
  );

  const openAuthModal = useCallback(() => setShowAuthModal(true), []);
  const closeAuthModal = useCallback(() => setShowAuthModal(false), []);

  const openStudyDrawer = useCallback((tab: StudyDrawerTab = 'notes') => {
    setStudyDrawerTab(tab);
    setShowStudyDrawer(true);
  }, []);

  const closeStudyDrawer = useCallback(() => setShowStudyDrawer(false), []);

  const updateStudyProfile = useCallback(
    async (
      updates: Partial<Pick<UserProfileData, 'displayName' | 'studyRole' | 'preferredTheme'>>
    ) => {
      setUserProfile((prev) => (prev ? { ...prev, ...updates } : prev));
      if (authUser?.emailVerified) {
        try {
          await updateUserProfileInCloud(authUser.uid, updates);
          showToast('Perfil atualizado na nuvem.');
        } catch (err) {
          console.error('Erro ao atualizar perfil no Firestore:', err);
          showToast('Alteração aplicada localmente; não foi possível sincronizar o perfil agora.');
        }
      }
    },
    [authUser, showToast]
  );

  const toggleFavorite = useCallback(
    async (drug: DrugEntity) => {
      const currentlyFav = Boolean(favoritesMap[drug.id]);
      const nextFav = !currentlyFav;
      setFavoritesMap((prev) => {
        const copy = { ...prev };
        if (!nextFav) {
          delete copy[drug.id];
        } else {
          copy[drug.id] = {
            ownerId: authUser?.uid || 'local',
            drugId: drug.id,
            drugName: drug.name,
            therapeuticArea: String(drug.therapeuticArea),
          };
        }
        return copy;
      });
      showToast(
        nextFav
          ? `${drug.name} adicionado aos favoritos.`
          : `${drug.name} removido dos favoritos.`
      );
      if (authUser?.emailVerified) {
        try {
          await setFavoriteInCloud(authUser.uid, drug, nextFav);
        } catch (err) {
          console.error('Erro ao sincronizar favorito:', err);
        }
      }
    },
    [authUser, favoritesMap, showToast]
  );

  const saveDrugNote = useCallback(
    async (
      drug: DrugEntity,
      content: string,
      clinicalPearls: string,
      studyMastery: StudyMasteryStatus
    ) => {
      const note: DrugNoteItem = {
        ownerId: authUser?.uid || 'local',
        drugId: drug.id,
        drugName: drug.name,
        content: content.trim(),
        clinicalPearls: clinicalPearls.trim(),
        studyMastery,
      };
      setNotesMap((prev) => ({ ...prev, [drug.id]: note }));
      showToast(`Anotação de ${drug.name} salva.`);
      if (authUser?.emailVerified) {
        try {
          await saveDrugNoteInCloud(authUser.uid, note);
        } catch (err) {
          console.error('Erro ao salvar nota no Firestore:', err);
        }
      }
    },
    [authUser, showToast]
  );

  const saveCurrentSimulation = useCallback(
    async (title: string, coadministeredId: string, clinicalNote: string) => {
      if (!selectedDrug) return;
      const sim: SavedSimulationItem = {
        ownerId: authUser?.uid || 'local',
        simId: `sim_${Date.now()}`,
        title: title.trim() || `${selectedDrug.name} (${doseFactor.toFixed(1)}x)`,
        drugId: selectedDrug.id,
        drugName: selectedDrug.name,
        organId: selectedOrgan,
        doseFactor,
        multiDose,
        intervalHours,
        coadministeredDrugId: coadministeredId,
        clinicalNote: clinicalNote.trim(),
      };
      setSavedSimulations((prev) => [sim, ...prev]);
      showToast(`Simulação "${sim.title}" salva.`);
      if (authUser?.emailVerified) {
        try {
          await saveSimulationInCloud(authUser.uid, sim);
        } catch (err) {
          console.error('Erro ao salvar simulação no Firestore:', err);
        }
      }
    },
    [authUser, doseFactor, intervalHours, multiDose, selectedDrug, selectedOrgan, showToast]
  );

  const loadSavedSimulation = useCallback(
    (sim: SavedSimulationItem) => {
      const target = allDrugs.find((d) => d.id === sim.drugId);
      if (target) {
        selectDrug(target);
      }
      setSelectedOrgan(sim.organId);
      setDoseFactorState(sim.doseFactor);
      setMultiDose(sim.multiDose);
      setIntervalHours(sim.intervalHours);
      setCoadministeredDrugId(sim.coadministeredDrugId || '');
      setActiveTab('simulator');
      setShowStudyDrawer(false);
      showToast(`Simulação "${sim.title}" carregada no Corpo PK.`);
    },
    [allDrugs, selectDrug, showToast]
  );

  const deleteSavedSimulation = useCallback(
    async (simId: string) => {
      setSavedSimulations((prev) => prev.filter((s) => s.simId !== simId));
      if (authUser?.emailVerified) {
        try {
          await deleteSimulationFromCloud(authUser.uid, simId);
        } catch (err) {
          console.error('Erro ao remover simulação:', err);
        }
      }
    },
    [authUser]
  );

  const markCaseCompleted = useCallback(
    async (caseId: string) => {
      let nextIds: string[] = [];
      setCompletedCaseIds((prev) => {
        nextIds = prev.includes(caseId) ? prev : [...prev, caseId];
        return nextIds;
      });
      if (authUser?.emailVerified) {
        try {
          const merged = Array.from(new Set([...completedCaseIds, caseId]));
          await updateUserProfileInCloud(authUser.uid, { completedCaseIds: merged });
        } catch (err) {
          console.error('Erro ao registrar caso clínico:', err);
        }
      }
    },
    [authUser, completedCaseIds]
  );

  const generateStudyQuiz = useCallback(
    async ({
      demand,
      questionCount,
      difficulty,
      contextMode,
    }: {
      demand: string;
      questionCount: number;
      difficulty: StudyQuizDifficulty;
      contextMode: StudyQuizContextMode;
    }): Promise<AiStudyDeck | null> => {
      setIsGeneratingQuiz(true);
      setQuizGenerationError(null);

      try {
        let contextSourceDrugs: DrugEntity[] = [];
        if (contextMode === 'SELECTED_DRUG' && selectedDrug) {
          contextSourceDrugs = [selectedDrug];
        } else if (contextMode === 'FAVORITES') {
          contextSourceDrugs = allDrugs.filter((d) => Boolean(favoritesMap[d.id])).slice(0, 6);
        } else if (contextMode === 'TO_REVIEW') {
          const toReview = allDrugs.filter(
            (d) =>
              notesMap[d.id]?.studyMastery === 'REVISAR' ||
              notesMap[d.id]?.studyMastery === 'EM_ESTUDO'
          );
          contextSourceDrugs = (toReview.length > 0 ? toReview : allDrugs.filter((d) => Boolean(notesMap[d.id]))).slice(0, 6);
        }

        const contextDrugs = contextSourceDrugs.map((d) => ({
          id: d.id,
          name: d.name,
          drugClass: d.drugClass,
          molecularTarget: d.molecularTarget,
          cypRole: d.cypRole,
          halfLifeHours: d.halfLifeHours,
          interactionsAndToxicity: d.interactionsAndToxicity,
          noteContent: notesMap[d.id]?.content || '',
          clinicalPearls: notesMap[d.id]?.clinicalPearls || '',
        }));

        const res = await fetch('/api/study/generate-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            demand: demand.trim(),
            questionCount,
            difficulty,
            contextDrugs,
          }),
        });

        const data = (await res.json()) as {
          deck?: Omit<AiStudyDeck, 'answersByQuestionId'>;
          error?: string;
        };

        if (!res.ok || !data.deck) {
          throw new Error(data.error || `Erro HTTP ${res.status} ao gerar questões.`);
        }

        const newDeck: AiStudyDeck = {
          ...data.deck,
          answersByQuestionId: {},
        };

        setAiStudyDecks((prev) => [newDeck, ...prev].slice(0, 15));
        setActiveQuizDeckId(newDeck.id);
        showToast(`${newDeck.questions.length} questões geradas para sua demanda!`);
        return newDeck;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Falha ao gerar perguntas de estudo com IA. Tente novamente.';
        setQuizGenerationError(msg);
        return null;
      } finally {
        setIsGeneratingQuiz(false);
      }
    },
    [allDrugs, favoritesMap, notesMap, selectedDrug, showToast]
  );

  const answerAiQuestion = useCallback(
    (deckId: string, questionId: string, selectedOptionIndex: number) => {
      setAiStudyDecks((prev) =>
        prev.map((deck) => {
          if (deck.id !== deckId) return deck;
          return {
            ...deck,
            answersByQuestionId: {
              ...deck.answersByQuestionId,
              [questionId]: selectedOptionIndex,
            },
          };
        })
      );
    },
    []
  );

  const deleteAiStudyDeck = useCallback(
    (deckId: string) => {
      setAiStudyDecks((prev) => {
        const next = prev.filter((d) => d.id !== deckId);
        if (activeQuizDeckId === deckId) {
          setActiveQuizDeckId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [activeQuizDeckId]
  );

  const customDrugsCount = customDrugs.length;
  const favoritesCount = Object.keys(favoritesMap).length;
  const notesCount = Object.keys(notesMap).length;
  const savedSimulationsCount = savedSimulations.length;

  const value: PharmaContextValue = {
    activeTab,
    setActiveTab,
    allDrugs,
    filteredDrugs,
    selectedDrug,
    selectedOrgan,
    selectedCellType,
    pkTimeHours,
    isPkPlaying,
    doseFactor,
    multiDose,
    intervalHours,
    coadministeredDrugId,
    searchQuery,
    areaFilter,
    antimicrobialFilter,
    isDarkTheme,
    showAiDialog,
    aiPrefillQuery,
    aiUiState,
    toastMessage,
    authUser,
    authReady,
    userProfile,
    showAuthModal,
    showStudyDrawer,
    studyDrawerTab,
    favoritesMap,
    notesMap,
    savedSimulations,
    completedCaseIds,
    customDrugsCount,
    favoritesCount,
    notesCount,
    savedSimulationsCount,
    generatingSimulationId,
    aiStudyDecks,
    activeQuizDeckId,
    isGeneratingQuiz,
    quizGenerationError,
    selectDrug,
    selectOrgan: setSelectedOrgan,
    selectCellType: setSelectedCellType,
    setPkTimeHours,
    togglePkPlay,
    setDoseFactor,
    setMultiDose,
    setIntervalHours,
    setCoadministeredDrugId,
    setSearchQuery,
    setAreaFilter,
    setAntimicrobialFilter,
    toggleTheme,
    openAiDialog,
    openAiDialogAndSynthesize,
    closeAiDialog,
    addDrugWithAi,
    addManualDrug,
    generateExclusiveSimulationForDrug,
    deleteCustomDrug,
    openAuthModal,
    closeAuthModal,
    openStudyDrawer,
    closeStudyDrawer,
    updateStudyProfile,
    toggleFavorite,
    saveDrugNote,
    saveCurrentSimulation,
    loadSavedSimulation,
    deleteSavedSimulation,
    markCaseCompleted,
    setActiveQuizDeckId,
    generateStudyQuiz,
    answerAiQuestion,
    deleteAiStudyDeck,
    showToast,
  };

  return <PharmaContext.Provider value={value}>{children}</PharmaContext.Provider>;
};

export function usePharma(): PharmaContextValue {
  const ctx = useContext(PharmaContext);
  if (!ctx) throw new Error('usePharma deve ser usado dentro de PharmaProvider.');
  return ctx;
}
