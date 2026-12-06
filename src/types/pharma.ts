export type TargetCellTypeId =
  | 'CELULA_BETA_PANCREATICA'
  | 'CELULA_ALFA_PANCREATICA'
  | 'CELULA_GAMA_PANCREATICA'
  | 'CELULA_HIPOFISARIA'
  | 'CELULA_PARATIREOIDE'
  | 'CELULA_ADRENOCORTICAL'
  | 'CELULA_ACINAR_EXOCRINA'
  | 'CELULA_ESPLENICA_TIMOCITO'
  | 'CELULA_GONADAL'
  | 'NEURONIO'
  | 'CARDIOMIOCITO'
  | 'ENDOTELIO_VASCULAR'
  | 'PLAQUETA'
  | 'CELULA_IMUNE_MASTOCITO'
  | 'CELULA_PARIETAL_GASTRICA'
  | 'HEPATOCITO'
  | 'ENTEROCITO'
  | 'NEFRON'
  | 'EPITELIO_BRONQUICO'
  | 'MUSCULO_LISO_BRONQUICO'
  | 'ADIPOCITO_MUSCULO'
  | 'OSSO_OSTEOCLASTO'
  | 'TIREOCITO'
  | 'UROTELIO_PROSTATA'
  | 'CELULA_TUMORAL'
  | 'BACTERIA'
  | 'PROTOZOARIO'
  | 'FUNGO'
  | 'VIRUS'
  | 'HELMINTO';

export interface TargetCellMeta {
  id: TargetCellTypeId;
  displayName: string;
  categoryLabel: string;
  keyOrganelle: string;
}

export const TARGET_CELL_TYPES: TargetCellMeta[] = [
  {
    id: 'CELULA_BETA_PANCREATICA',
    displayName: 'Célula Beta (Pâncreas)',
    categoryLabel: 'Ilhota de Langerhans',
    keyOrganelle: 'Canal K_ATP (SUR1/Kir6.2), GLP-1R & Grânulos de Insulina',
  },
  {
    id: 'CELULA_ALFA_PANCREATICA',
    displayName: 'Célula Alfa (Pâncreas)',
    categoryLabel: 'Ilhota de Langerhans',
    keyOrganelle: 'Receptores SSTR2/5, GLP-1R & Grânulos de Glucagon',
  },
  {
    id: 'CELULA_GAMA_PANCREATICA',
    displayName: 'Célula Gama / PP (Pâncreas)',
    categoryLabel: 'Ilhota Pancreática (PP)',
    keyOrganelle: 'Receptor M3 Vagal, SSTR & Polipeptídeo Pancreático',
  },
  {
    id: 'CELULA_HIPOFISARIA',
    displayName: 'Célula Hipofisária',
    categoryLabel: 'Hipotálamo & Hipófise',
    keyOrganelle: 'Receptores D2, GnRH-R, SSTR2/5 & Eixo V2/ACTH/GH',
  },
  {
    id: 'CELULA_PARATIREOIDE',
    displayName: 'Célula Paratireoidiana',
    categoryLabel: 'Glândula Paratireoide',
    keyOrganelle: 'Receptor Sensor Ca²⁺ (CaSR), Receptor Vit. D (VDR) & PTH',
  },
  {
    id: 'CELULA_ADRENOCORTICAL',
    displayName: 'Célula Suprarrenal (Adrenal)',
    categoryLabel: 'Córtex & Medula Adrenal',
    keyOrganelle: 'CYP11B1/CYP11B2, Receptor ACTH, Aldosterona & Cromafim',
  },
  {
    id: 'CELULA_ACINAR_EXOCRINA',
    displayName: 'Célula Acinar Exócrina',
    categoryLabel: 'Salivar / Pâncreas / Suor',
    keyOrganelle: 'Receptor M3 Muscarínico, Canal CFTR Cl⁻ & Zimogênio',
  },
  {
    id: 'CELULA_ESPLENICA_TIMOCITO',
    displayName: 'Célula Esplênica / Timócito',
    categoryLabel: 'Baço & Timo (Linfóide)',
    keyOrganelle: 'Macrófago Esplênico (SYK/FcγR), Linfócito T & Calcineurina',
  },
  {
    id: 'CELULA_GONADAL',
    displayName: 'Célula Gonadal (Ovário/Test.)',
    categoryLabel: 'Gônadas Endócrinas',
    keyOrganelle: 'Aromatase (CYP19A1), CYP17A1, Receptor FSH/LH & ERα/AR',
  },
  {
    id: 'NEURONIO',
    displayName: 'Neurônio',
    categoryLabel: 'Sistema Nervoso',
    keyOrganelle: 'Fenda Sináptica, Receptores GABA-A / D2 / NMDA',
  },
  {
    id: 'CARDIOMIOCITO',
    displayName: 'Cardiomiócito',
    categoryLabel: 'Miocárdio',
    keyOrganelle: 'Bomba Na⁺/K⁺-ATPase, Canal Ca²⁺-L & Retículo Sarcoplasmático',
  },
  {
    id: 'ENDOTELIO_VASCULAR',
    displayName: 'Endotélio & Vaso',
    categoryLabel: 'Sistema Vascular',
    keyOrganelle: 'eNOS (NO-cGMP), AT1R, ECA, PDE5 & Canal Cav1.2 Vascular',
  },
  {
    id: 'PLAQUETA',
    displayName: 'Plaqueta (Trombócito)',
    categoryLabel: 'Hemostasia & Sangue',
    keyOrganelle: 'COX-1 (Ser530), Receptor P2Y12 & Integrina GPIIb/IIIa',
  },
  {
    id: 'CELULA_IMUNE_MASTOCITO',
    displayName: 'Célula Imune / Mastócito',
    categoryLabel: 'Imunidade & Inflamação',
    keyOrganelle: 'Receptor H1, CysLT1, Calcineurina/NFAT & CD20',
  },
  {
    id: 'CELULA_PARIETAL_GASTRICA',
    displayName: 'Célula Parietal Gástrica',
    categoryLabel: 'Mucosa Gástrica',
    keyOrganelle: 'Bomba H⁺/K⁺-ATPase (Canalículo Secretor), Receptor H2 & M3',
  },
  {
    id: 'HEPATOCITO',
    displayName: 'Hepatócito',
    categoryLabel: 'Parênquima Hepático',
    keyOrganelle: 'Retículo Liso (CYP450), HMG-CoA, UGT & Canalículo Biliar',
  },
  {
    id: 'ENTEROCITO',
    displayName: 'Enterócito',
    categoryLabel: 'Epitélio Intestinal',
    keyOrganelle: 'Borda em Escova, Transportador OCT1/SGLT1 & P-gp',
  },
  {
    id: 'NEFRON',
    displayName: 'Néfron',
    categoryLabel: 'Túbulo Renal',
    keyOrganelle: 'Túbulo Proximal (SGLT2/OAT) & Ducto Coletor (ENaC/AQP2)',
  },
  {
    id: 'EPITELIO_BRONQUICO',
    displayName: 'Epitélio Brônquico',
    categoryLabel: 'Via Aérea / Pulmão',
    keyOrganelle: 'Cílios, Macrófago Alveolar & Receptor GR Nuclear',
  },
  {
    id: 'MUSCULO_LISO_BRONQUICO',
    displayName: 'Músculo Liso Brônquico',
    categoryLabel: 'Via Aérea / Brônquios',
    keyOrganelle: 'Receptor β2-Adrenérgico (Gs/AMPc) & Receptor Muscarínico M3',
  },
  {
    id: 'ADIPOCITO_MUSCULO',
    displayName: 'Adipócito & Músculo Esq.',
    categoryLabel: 'Tecido Metabólico',
    keyOrganelle: 'Receptor Nuclear PPAR-γ, Vesícula GLUT4 & β3-Adrenoceptor',
  },
  {
    id: 'OSSO_OSTEOCLASTO',
    displayName: 'Osteoclasto / Osso',
    categoryLabel: 'Remodelação Óssea',
    keyOrganelle: 'Via RANKL/RANK, Farnesil Pirofosfato Sintase & Borda Franjada',
  },
  {
    id: 'TIREOCITO',
    displayName: 'Tireócito (Tireoide)',
    categoryLabel: 'Glândula Tireoide',
    keyOrganelle: 'Simportador NIS (Na⁺/I⁻), Tireoperoxidase (TPO) & Receptor TR',
  },
  {
    id: 'UROTELIO_PROSTATA',
    displayName: 'Próstata & Urotélio',
    categoryLabel: 'Trato Geniturinário',
    keyOrganelle: 'Receptor α1A-Adrenérgico, 5α-Redutase & Canal M3 Vesical',
  },
  {
    id: 'CELULA_TUMORAL',
    displayName: 'Célula Tumoral',
    categoryLabel: 'Oncologia',
    keyOrganelle: 'Receptor HER2/EGFR, Via MAPK/PI3K & Núcleo Mitótico',
  },
  {
    id: 'BACTERIA',
    displayName: 'Bactéria',
    categoryLabel: 'Célula Procariótica',
    keyOrganelle: 'M. tuberculosis (Ác. Micólicos/Ddn), Peptidoglicano, Urease (H. pylori) & 30S/50S',
  },
  {
    id: 'PROTOZOARIO',
    displayName: 'Protozoário',
    categoryLabel: 'Parasito Unicelular',
    keyOrganelle: 'Disco/Hidrogenossomo (Giardia), Hemozoína & Cinetoplasto',
  },
  {
    id: 'FUNGO',
    displayName: 'Fungo',
    categoryLabel: 'Célula Fúngica',
    keyOrganelle: 'Parede 1,3-β-glucana, Ergosterol & Esqualeno Epoxidase',
  },
  {
    id: 'VIRUS',
    displayName: 'Vírus',
    categoryLabel: 'Agente Viral',
    keyOrganelle: 'Capsídeo, Integrase, Neuraminidase, Protease Mpro & RdRp',
  },
  {
    id: 'HELMINTO',
    displayName: 'Helminto',
    categoryLabel: 'Metazoário Parasito',
    keyOrganelle: 'Cutícula/Tegumento, β-Tubulina, GluCl & Canais de Ca²⁺',
  },
];

export const TARGET_CELL_MAP: Record<TargetCellTypeId, TargetCellMeta> = Object.fromEntries(
  TARGET_CELL_TYPES.map((c) => [c.id, c])
) as Record<TargetCellTypeId, TargetCellMeta>;

export type TherapeuticAreaId =
  | 'AVANCADOS_DOC'
  | 'TUBERCULOSE'
  | 'ANTIMICROBIANOS'
  | 'SNC'
  | 'ENDOCRINOLOGIA'
  | 'ONCOLOGIA'
  | 'TOXICOLOGIA'
  | 'OUTROS_CLINICOS';

export interface TherapeuticAreaMeta {
  id: TherapeuticAreaId;
  displayName: string;
  shortLabel: string;
}

export const THERAPEUTIC_AREAS: TherapeuticAreaMeta[] = [
  { id: 'AVANCADOS_DOC', displayName: 'Avaliação Avançada (Doc)', shortLabel: 'Avançados' },
  { id: 'TUBERCULOSE', displayName: 'Tuberculose & Adjuvantes', shortLabel: 'Tuberculose' },
  { id: 'ANTIMICROBIANOS', displayName: 'Antimicrobianos', shortLabel: 'Antimicrob.' },
  { id: 'SNC', displayName: 'Sistema Nervoso Central', shortLabel: 'SNC' },
  { id: 'ENDOCRINOLOGIA', displayName: 'Endocrinologia & Metab.', shortLabel: 'Endocrino' },
  { id: 'ONCOLOGIA', displayName: 'Oncologia & Terapias Avançadas', shortLabel: 'Oncologia' },
  { id: 'TOXICOLOGIA', displayName: 'Toxicologia, Antídotos & CYP', shortLabel: 'Toxicologia' },
  { id: 'OUTROS_CLINICOS', displayName: 'Outros Fármacos Clínicos', shortLabel: 'Clínicos' },
];

export const THERAPEUTIC_AREA_MAP: Record<TherapeuticAreaId, TherapeuticAreaMeta> = Object.fromEntries(
  THERAPEUTIC_AREAS.map((a) => [a.id, a])
) as Record<TherapeuticAreaId, TherapeuticAreaMeta>;

export type AntimicrobialSubtypeId =
  | 'NONE'
  | 'ANTIBIOTICO'
  | 'ANTIFUNGICO'
  | 'ANTIVIRAL'
  | 'ANTIPARASITARIO';

export interface AntimicrobialSubtypeMeta {
  id: AntimicrobialSubtypeId;
  displayName: string;
}

export const ANTIMICROBIAL_SUBTYPES: AntimicrobialSubtypeMeta[] = [
  { id: 'NONE', displayName: 'Não antimicrobiano' },
  { id: 'ANTIBIOTICO', displayName: 'Antibióticos' },
  { id: 'ANTIFUNGICO', displayName: 'Antifúngicos' },
  { id: 'ANTIVIRAL', displayName: 'Antivirais' },
  { id: 'ANTIPARASITARIO', displayName: 'Antiparasitários' },
];

export const ANTIMICROBIAL_SUBTYPE_MAP: Record<AntimicrobialSubtypeId, AntimicrobialSubtypeMeta> =
  Object.fromEntries(ANTIMICROBIAL_SUBTYPES.map((s) => [s.id, s])) as Record<
    AntimicrobialSubtypeId,
    AntimicrobialSubtypeMeta
  >;

export type VirtualOrganId =
  | 'CEREBRO'
  | 'HIPOTALAMO_HIPOFISE'
  | 'TIREOIDE'
  | 'GLANDULAS_EXOCRINAS'
  | 'TIMO'
  | 'PULMAO'
  | 'CORACAO'
  | 'FIGADO'
  | 'BACO'
  | 'PANCREAS_TECIDO'
  | 'SUPRARRENAIS'
  | 'RINS'
  | 'INTESTINO'
  | 'GONADAS_REPRODUTOR'
  | 'MEDULA_SANGUE';

export interface VirtualOrganMeta {
  id: VirtualOrganId;
  displayName: string;
  physiologicalRole: string;
}

export const VIRTUAL_ORGANS: VirtualOrganMeta[] = [
  { id: 'CEREBRO', displayName: 'Encéfalo / SNC', physiologicalRole: 'Barreira Hematoencefálica, Pineal & Sinapses' },
  {
    id: 'HIPOTALAMO_HIPOFISE',
    displayName: 'Hipotálamo & Hipófise',
    physiologicalRole: 'Eixo Endócrino Mestre (TSH, ACTH, GH, Prolactina, ADH)',
  },
  {
    id: 'TIREOIDE',
    displayName: 'Tireoide & Paratireoides',
    physiologicalRole: 'Síntese T3/T4 (Folículo) & Regulação do Ca²⁺ (PTH)',
  },
  {
    id: 'GLANDULAS_EXOCRINAS',
    displayName: 'Glândulas Exócrinas',
    physiologicalRole: 'Salivares (Parótida/Submand.), Lacrimais & Sudoríparas',
  },
  { id: 'TIMO', displayName: 'Timo', physiologicalRole: 'Maturação de Linfócitos T & Imunidade Mediastinal' },
  { id: 'PULMAO', displayName: 'Pulmões / Brônquios', physiologicalRole: 'Alvéolos, Músculo Liso, Macrófagos & Mucosa' },
  { id: 'CORACAO', displayName: 'Coração', physiologicalRole: 'Miocárdio, Nó AV, Peptídeo ANP & Débito Cardíaco' },
  { id: 'FIGADO', displayName: 'Fígado (Hepatócito)', physiologicalRole: 'Metabolismo Fase I/II, Bile Exócrina & IGF-1' },
  { id: 'BACO', displayName: 'Baço', physiologicalRole: 'Polpa Branca/Vermelha, Fagocitose Esplênica & Imunidade' },
  {
    id: 'PANCREAS_TECIDO',
    displayName: 'Pâncreas (Endócrino/Exócrino)',
    physiologicalRole: 'Ilhotas α/β/γ (Insulina/Glucagon) & Ácinos Digestivos',
  },
  {
    id: 'SUPRARRENAIS',
    displayName: 'Suprarrenais (Adrenais)',
    physiologicalRole: 'Córtex (Cortisol/Aldosterona) & Medula (Catecolaminas)',
  },
  { id: 'RINS', displayName: 'Rins (Néfron)', physiologicalRole: 'Filtração Glomerular, Secreção, EPO & Excreção' },
  {
    id: 'INTESTINO',
    displayName: 'Trato GI (Estômago/Intestino)',
    physiologicalRole: 'Mucosa Parietal Ácida, Absorção Portal & P-gp',
  },
  {
    id: 'GONADAS_REPRODUTOR',
    displayName: 'Gônadas & Próstata',
    physiologicalRole: 'Ovários, Testículos, Estroma Prostático & Esteroides',
  },
  {
    id: 'MEDULA_SANGUE',
    displayName: 'Sangue / Medula / Linfa',
    physiologicalRole: 'Ligação Proteica, Plaquetas, Imunidade & Ossos',
  },
];

export const VIRTUAL_ORGAN_MAP: Record<VirtualOrganId, VirtualOrganMeta> = Object.fromEntries(
  VIRTUAL_ORGANS.map((o) => [o.id, o])
) as Record<VirtualOrganId, VirtualOrganMeta>;

export type CellularFlowType =
  | 'EXTERIOR_TO_MEMBRANE'
  | 'MEMBRANE_TO_CYTOSOL'
  | 'CYTOSOL_TO_NUCLEUS'
  | 'CYTOSOL_TO_MITOCHONDRIA'
  | 'PATHOGEN_ENVELOPE_TO_CORE'
  | 'VESICLE_EXOCYTOSIS'
  | 'SYNAPTIC_CLEFT_MODULATION';

export type InteractionModeType =
  | 'INHIBITION'
  | 'ACTIVATION'
  | 'ALLOSTERIC_PAM'
  | 'COVALENT_BLOCK'
  | 'PORE_LYSIS'
  | 'GENE_SILENCING';

export type MoleculeShapeType =
  | 'HEX_SMALL'
  | 'ANTIBODY_Y'
  | 'PEPTIDE_CHAIN'
  | 'ION_COMPLEX'
  | 'PRODRUG_RING';

export interface CustomMolecularSimulation {
  archetype: string;
  title: string;
  targetLabel: string;
  cofactorLabel: string;
  reactantLabel: string;
  pathwayLabel: string;
  outcomeBanner: string;
  stageLabels: string[];
  accentColor: string;
  secondaryColor: string;
  cellularFlow: CellularFlowType;
  interactionMode: InteractionModeType;
  moleculeShape: MoleculeShapeType;
  generatedByAi: boolean;
  generatedAtMillis: number;
}

export interface DrugEntity {
  id: string;
  name: string;
  drugBankId: string;
  isFeaturedDocDrug: boolean;
  isAiGenerated: boolean;
  isManualCustom?: boolean;
  therapeuticArea: TherapeuticAreaId | string;
  antimicrobialSubtype: AntimicrobialSubtypeId | string;
  drugClass: string;
  primaryOrgan: VirtualOrganId | string;
  targetCellType: TargetCellTypeId | string;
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
  phase1Pathway: string;
  phase1Reaction: string;
  phase2Pathway: string;
  phase2Reaction: string;
  cypRole: string;
  activeMetabolites: string;
  biliaryRenalSplit: string;
  clinicalIndications: string;
  interactionsAndToxicity: string;
  createdAtMillis: number;
  molecularFormula: string;
  cellBiochemSteps: string;
  drugBankSourceNote: string;
  customSimulation?: CustomMolecularSimulation;
}

export type StudyRole = 'ESTUDANTE' | 'RESIDENTE' | 'CLINICO' | 'DOCENTE';
export type StudyMasteryStatus = 'REVISAR' | 'EM_ESTUDO' | 'DOMINADO';

export interface UserProfileData {
  ownerId: string;
  displayName: string;
  studyRole: StudyRole;
  preferredTheme: 'dark' | 'light';
  completedCaseIds: string[];
}

export interface DrugFavoriteItem {
  ownerId: string;
  drugId: string;
  drugName: string;
  therapeuticArea: string;
}

export interface DrugNoteItem {
  ownerId: string;
  drugId: string;
  drugName: string;
  content: string;
  clinicalPearls: string;
  studyMastery: StudyMasteryStatus;
}

export interface SavedSimulationItem {
  ownerId: string;
  simId: string;
  title: string;
  drugId: string;
  drugName: string;
  organId: VirtualOrganId;
  doseFactor: number;
  multiDose: boolean;
  intervalHours: number;
  coadministeredDrugId: string;
  clinicalNote: string;
}

export type StudyQuizDifficulty = 'GRADUACAO' | 'RESIDENCIA' | 'AVANCADO';
export type StudyQuizContextMode = 'SELECTED_DRUG' | 'FAVORITES' | 'TO_REVIEW' | 'NONE';

export interface AiStudyQuestion {
  id: string;
  specialty: string;
  difficultyLabel: string;
  relatedDrugName: string;
  vignette: string;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string;
  clinicalPearl: string;
}

export interface AiStudyDeck {
  id: string;
  deckTitle: string;
  studyFocusSummary: string;
  demandPrompt: string;
  difficulty: StudyQuizDifficulty;
  createdAtMillis: number;
  questions: AiStudyQuestion[];
  answersByQuestionId: Record<string, number>;
}

export function resolveArea(drug: DrugEntity): TherapeuticAreaMeta {
  return THERAPEUTIC_AREA_MAP[drug.therapeuticArea as TherapeuticAreaId] ?? THERAPEUTIC_AREA_MAP.OUTROS_CLINICOS;
}

export function resolveSubtype(drug: DrugEntity): AntimicrobialSubtypeMeta {
  return (
    ANTIMICROBIAL_SUBTYPE_MAP[drug.antimicrobialSubtype as AntimicrobialSubtypeId] ??
    ANTIMICROBIAL_SUBTYPE_MAP.NONE
  );
}

export function resolveCellType(drug: DrugEntity): TargetCellMeta {
  return TARGET_CELL_MAP[drug.targetCellType as TargetCellTypeId] ?? TARGET_CELL_MAP.HEPATOCITO;
}

export function resolveOrgan(drug: DrugEntity): VirtualOrganMeta {
  return VIRTUAL_ORGAN_MAP[drug.primaryOrgan as VirtualOrganId] ?? VIRTUAL_ORGAN_MAP.FIGADO;
}

export function resolveCellSteps(drug: DrugEntity): string[] {
  const explicit = (drug.cellBiochemSteps || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  if (explicit.length >= 3) return explicit.slice(0, 3);
  const cell = resolveCellType(drug);
  return [
    `1. Ligação/Entrada em ${cell.displayName}: ${drug.molecularTarget}`,
    `2. Reação Bioquímica: ${drug.chemicalReaction}`,
    `3. Desfecho Celular: ${drug.cellularEffect}`,
  ];
}

export type MainDestinationId = 'home' | 'simulator' | 'cells' | 'hepatocyte' | 'table';
export type HepatocyteZoneId = 'UPTAKE' | 'PHASE1' | 'PHASE2' | 'EFFLUX';

export type AiAddUiState =
  | { status: 'IDLE' }
  | { status: 'LOOKING_UP_DRUGBANK'; query: string }
  | { status: 'STREAMING_AI'; query: string; bytesReceived: number; sourceBadge: string }
  | { status: 'SUCCESS'; drug: DrugEntity }
  | { status: 'ERROR'; message: string };

