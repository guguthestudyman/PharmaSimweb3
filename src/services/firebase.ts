import { initializeApp } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  linkWithCredential,
  linkWithPopup,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type FieldValue,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  CustomMolecularSimulation,
  DrugEntity,
  DrugFavoriteItem,
  DrugNoteItem,
  SavedSimulationItem,
  StudyRole,
  UserProfileData,
} from '../types/pharma';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Verifique a configuração do Firebase: cliente offline.');
    }
  }
}
void testConnection();

export function mapAuthErrorToPortuguese(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  const msg = error instanceof Error ? error.message : String(error);

  if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
    return `Provedor E-mail/Senha ainda não habilitado no Console do Firebase (o provisionamento automático ativa apenas o provedor Google). Use "Continuar com Google" ou ative E-mail/Senha em Firebase Console > Authentication > Sign-in method (projeto ${firebaseConfig.projectId}).`;
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'A janela de login foi fechada antes de concluir a autenticação.';
  }
  if (code === 'auth/popup-blocked') {
    return 'O navegador bloqueou o pop-up de login. Permita pop-ups para continuar com o Google.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Este e-mail já está cadastrado. Faça login ou vincule o Google em Conta & Segurança.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'E-mail ou senha inválidos.';
  }
  if (code === 'auth/weak-password') {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (code === 'auth/credential-already-in-use') {
    return 'Esta conta Google já está associada a outro usuário.';
  }
  if (code === 'auth/provider-already-linked') {
    return 'Este provedor já está vinculado à sua conta.';
  }
  if (code === 'auth/requires-recent-login') {
    return 'Por segurança, entre novamente antes de alterar ou vincular credenciais.';
  }
  return msg || 'Falha na autenticação Firebase.';
}

export async function signInWithGooglePopup() {
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(email: string, password: string, displayName: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 120) });
  }
  if (!cred.user.emailVerified) {
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // ignore mail throttle
    }
  }
  return cred;
}

export async function linkCurrentUserWithGoogle() {
  if (!auth.currentUser) throw new Error('Usuário não autenticado.');
  const res = await linkWithPopup(auth.currentUser, googleProvider);
  await reload(res.user);
  await res.user.getIdToken(true);
  return res.user;
}

export async function linkCurrentUserWithEmailPassword(password: string) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('É necessário ter um e-mail associado à sessão atual.');
  }
  const credential = EmailAuthProvider.credential(user.email, password);
  const res = await linkWithCredential(user, credential);
  await reload(res.user);
  await res.user.getIdToken(true);
  return res.user;
}

export async function resendCurrentVerificationEmail() {
  if (!auth.currentUser) throw new Error('Usuário não autenticado.');
  await sendEmailVerification(auth.currentUser);
}

export async function reloadCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  await auth.currentUser.getIdToken(true);
  return auth.currentUser;
}

export async function signOutFirebase() {
  await signOut(auth);
}

// Sanitization helpers keeping Firestore payloads aligned with firebase-blueprint.json & firestore.rules
function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `${fallbackPrefix}_${Date.now()}`;
}

const VALID_THERAPEUTIC_AREAS = new Set([
  'AVANCADOS_DOC',
  'TUBERCULOSE',
  'ANTIMICROBIANOS',
  'SNC',
  'ENDOCRINOLOGIA',
  'ONCOLOGIA',
  'TOXICOLOGIA',
  'OUTROS_CLINICOS',
]);

const VALID_ANTIMICROBIAL_SUBTYPES = new Set([
  'NONE',
  'ANTIBIOTICO',
  'ANTIFUNGICO',
  'ANTIVIRAL',
  'ANTIPARASITARIO',
]);

const VALID_CELLULAR_FLOWS = new Set([
  'EXTERIOR_TO_MEMBRANE',
  'MEMBRANE_TO_CYTOSOL',
  'CYTOSOL_TO_NUCLEUS',
  'CYTOSOL_TO_MITOCHONDRIA',
  'PATHOGEN_ENVELOPE_TO_CORE',
  'VESICLE_EXOCYTOSIS',
  'SYNAPTIC_CLEFT_MODULATION',
]);

const VALID_INTERACTION_MODES = new Set([
  'INHIBITION',
  'ACTIVATION',
  'ALLOSTERIC_PAM',
  'COVALENT_BLOCK',
  'PORE_LYSIS',
  'GENE_SILENCING',
]);

const VALID_MOLECULE_SHAPES = new Set([
  'HEX_SMALL',
  'ANTIBODY_Y',
  'PEPTIDE_CHAIN',
  'ION_COMPLEX',
  'PRODRUG_RING',
]);

function clampStr(val: string | undefined | null, maxLen: number, fallback = '', minLen = 0): string {
  const trimmed = String(val ?? '').trim();
  const resolved = trimmed.length >= minLen && trimmed.length > 0 ? trimmed : fallback.trim();
  return resolved.slice(0, maxLen);
}

function clampColor(val: string | undefined | null, fallback: string): string {
  const trimmed = String(val ?? '').trim();
  return trimmed.length >= 4 && trimmed.length <= 24 ? trimmed : fallback;
}

function serializeCustomSimulation(sim: CustomMolecularSimulation): Record<string, unknown> {
  const rawStages = Array.isArray(sim.stageLabels)
    ? sim.stageLabels.map((s) => clampStr(s, 160, '')).filter(Boolean).slice(0, 3)
    : [];
  const stageLabels =
    rawStages.length > 0
      ? rawStages
      : ['1. Ligação ao Alvo', '2. Modulação Bioquímica', '3. Resposta Celular ✓'];

  return {
    archetype: clampStr(sim.archetype, 80, 'CUSTOM_MOLECULAR_SCENE', 2),
    title: clampStr(sim.title, 220, 'Simulação Molecular Exclusiva', 2),
    targetLabel: clampStr(sim.targetLabel, 140, 'Alvo Molecular'),
    cofactorLabel: clampStr(sim.cofactorLabel, 140, 'Cofator Celular'),
    reactantLabel: clampStr(sim.reactantLabel, 140, 'Via Intracelular'),
    pathwayLabel: clampStr(sim.pathwayLabel, 180, 'Transdução Bioquímica'),
    outcomeBanner: clampStr(sim.outcomeBanner, 180, 'EFEITO CELULAR ESTABELECIDO'),
    stageLabels,
    accentColor: clampColor(sim.accentColor, '#00E5FF'),
    secondaryColor: clampColor(sim.secondaryColor, '#10B981'),
    cellularFlow: VALID_CELLULAR_FLOWS.has(sim.cellularFlow)
      ? sim.cellularFlow
      : 'EXTERIOR_TO_MEMBRANE',
    interactionMode: VALID_INTERACTION_MODES.has(sim.interactionMode)
      ? sim.interactionMode
      : 'INHIBITION',
    moleculeShape: VALID_MOLECULE_SHAPES.has(sim.moleculeShape)
      ? sim.moleculeShape
      : 'HEX_SMALL',
    generatedByAi: Boolean(sim.generatedByAi),
    generatedAtMillis: Number(sim.generatedAtMillis || Date.now()),
  };
}

export function buildFirestoreCustomDrugPayload(
  uid: string,
  drug: DrugEntity,
  isUpdate: boolean,
  _existingCreatedAt?: FieldValue | unknown
) {
  const safeId = sanitizeId(drug.id, 'custom');
  const therapeuticArea = VALID_THERAPEUTIC_AREAS.has(String(drug.therapeuticArea))
    ? String(drug.therapeuticArea)
    : 'OUTROS_CLINICOS';
  const antimicrobialSubtype = VALID_ANTIMICROBIAL_SUBTYPES.has(String(drug.antimicrobialSubtype))
    ? String(drug.antimicrobialSubtype)
    : 'NONE';

  const mutableFields: Record<string, unknown> = {
    name: clampStr(drug.name, 160, 'Fármaco Personalizado'),
    drugBankId: clampStr(drug.drugBankId, 64, 'Custom'),
    molecularFormula: clampStr(drug.molecularFormula, 120, ''),
    therapeuticArea,
    antimicrobialSubtype,
    drugClass: clampStr(drug.drugClass, 200, 'Classe Farmacológica'),
    primaryOrgan: clampStr(drug.primaryOrgan, 64, 'FIGADO', 2),
    targetCellType: clampStr(drug.targetCellType, 64, 'HEPATOCITO', 2),
    route: clampStr(drug.route, 80, 'VO', 1),
    bioavailabilityPercent: Math.max(
      0,
      Math.min(100, Math.round(Number.isFinite(Number(drug.bioavailabilityPercent)) ? Number(drug.bioavailabilityPercent) : 0))
    ),
    tmaxHours: Math.max(
      0,
      Math.min(240, Number.isFinite(Number(drug.tmaxHours)) ? Number(drug.tmaxHours) : 1)
    ),
    halfLifeHours: Math.max(
      0.1,
      Math.min(5000, Number.isFinite(Number(drug.halfLifeHours)) && Number(drug.halfLifeHours) > 0 ? Number(drug.halfLifeHours) : 6)
    ),
    vdLiters: Math.max(
      0,
      Math.min(100000, Number.isFinite(Number(drug.vdLiters)) ? Number(drug.vdLiters) : 40)
    ),
    proteinBindingPercent: Math.max(0, Math.min(100, Math.round(Number(drug.proteinBindingPercent) || 0))),
    clearanceRoute: clampStr(drug.clearanceRoute, 240, 'Hepática / Renal'),
    molecularTarget: clampStr(drug.molecularTarget, 300, 'Alvo Molecular'),
    mechanismOfAction: clampStr(drug.mechanismOfAction, 1800, 'Mecanismo farmacológico'),
    chemicalReaction: clampStr(drug.chemicalReaction, 800, ''),
    cellularEffect: clampStr(drug.cellularEffect, 1000, ''),
    phase1Pathway: clampStr(drug.phase1Pathway, 400, ''),
    phase1Reaction: clampStr(drug.phase1Reaction, 800, ''),
    phase2Pathway: clampStr(drug.phase2Pathway, 400, ''),
    phase2Reaction: clampStr(drug.phase2Reaction, 800, ''),
    cypRole: clampStr(drug.cypRole, 500, ''),
    activeMetabolites: clampStr(drug.activeMetabolites, 500, ''),
    biliaryRenalSplit: clampStr(drug.biliaryRenalSplit, 240, ''),
    clinicalIndications: clampStr(drug.clinicalIndications, 1200, ''),
    interactionsAndToxicity: clampStr(drug.interactionsAndToxicity, 1400, ''),
    cellBiochemSteps: clampStr(drug.cellBiochemSteps, 1400, ''),
    drugBankSourceNote: clampStr(drug.drugBankSourceNote, 240, ''),
    updatedAt: serverTimestamp(),
  };

  if (drug.customSimulation) {
    mutableFields.customSimulation = serializeCustomSimulation(drug.customSimulation);
  }

  if (isUpdate) {
    return { safeId, payload: mutableFields };
  }

  const createPayload: Record<string, unknown> = {
    ...mutableFields,
    ownerId: uid,
    id: safeId,
    isFeaturedDocDrug: false,
    isAiGenerated: Boolean(drug.isAiGenerated),
    isManualCustom: Boolean(drug.isManualCustom),
    createdAtMillis: Number(drug.createdAtMillis || Date.now()),
    createdAt: serverTimestamp(),
  };

  return { safeId, payload: createPayload };
}

export async function ensureUserAccountDocs(
  user: User,
  preferredTheme: 'dark' | 'light',
  studyRole: StudyRole = 'ESTUDANTE'
): Promise<UserProfileData | null> {
  if (!user.emailVerified) {
    return null;
  }
  const uid = sanitizeId(user.uid, 'user');
  const profileRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  let profileData: UserProfileData = {
    ownerId: uid,
    displayName: clampStr(user.displayName || user.email?.split('@')[0] || 'Estudante', 120),
    studyRole,
    preferredTheme,
    completedCaseIds: [],
  };

  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, {
        ...profileData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data() as Record<string, unknown>;
      profileData = {
        ownerId: uid,
        displayName: String(existing.displayName || profileData.displayName),
        studyRole: (existing.studyRole as StudyRole) || 'ESTUDANTE',
        preferredTheme: (existing.preferredTheme as 'dark' | 'light') || preferredTheme,
        completedCaseIds: Array.isArray(existing.completedCaseIds)
          ? (existing.completedCaseIds as string[])
          : [],
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  try {
    const privSnap = await getDoc(privateRef);
    const providers = user.providerData.map((p) => clampStr(p.providerId, 64)).slice(0, 5);
    const safeEmail = clampStr(user.email || 'usuario@pharmasim.app', 254);

    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        ownerId: uid,
        email: safeEmail,
        linkedProviders: providers,
        emailVerified: Boolean(user.emailVerified),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(privateRef, {
        email: safeEmail,
        linkedProviders: providers,
        emailVerified: Boolean(user.emailVerified),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/info`);
  }

  return profileData;
}

export async function updateUserProfileInCloud(
  uid: string,
  updates: Partial<Pick<UserProfileData, 'displayName' | 'studyRole' | 'preferredTheme' | 'completedCaseIds'>>
) {
  const safeUid = sanitizeId(uid, 'user');
  const ref = doc(db, 'users', safeUid);
  const path = `users/${safeUid}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName !== undefined) payload.displayName = clampStr(updates.displayName, 120, 'Usuário');
    if (updates.studyRole !== undefined) payload.studyRole = updates.studyRole;
    if (updates.preferredTheme !== undefined) payload.preferredTheme = updates.preferredTheme;
    if (updates.completedCaseIds !== undefined) {
      payload.completedCaseIds = updates.completedCaseIds.slice(0, 40).map((id) => clampStr(id, 80));
    }
    await updateDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export interface LoadedCloudBundle {
  customDrugs: DrugEntity[];
  favorites: Record<string, DrugFavoriteItem>;
  notes: Record<string, DrugNoteItem>;
  simulations: SavedSimulationItem[];
}

export async function loadUserCloudBundle(uid: string): Promise<LoadedCloudBundle> {
  const safeUid = sanitizeId(uid, 'user');
  const drugsPath = `users/${safeUid}/customDrugs`;
  const favsPath = `users/${safeUid}/favorites`;
  const notesPath = `users/${safeUid}/drugNotes`;
  const simsPath = `users/${safeUid}/savedSimulations`;

  const [drugsSnap, favsSnap, notesSnap, simsSnap] = await Promise.all([
    getDocs(query(collection(db, drugsPath), where('ownerId', '==', safeUid), limit(1000))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, drugsPath)
    ),
    getDocs(query(collection(db, favsPath), where('ownerId', '==', safeUid), limit(1000))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, favsPath)
    ),
    getDocs(query(collection(db, notesPath), where('ownerId', '==', safeUid), limit(1000))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, notesPath)
    ),
    getDocs(query(collection(db, simsPath), where('ownerId', '==', safeUid), limit(500))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, simsPath)
    ),
  ]);

  const customDrugs: DrugEntity[] = drugsSnap.docs.map((d) => {
    const raw = d.data() as Record<string, unknown>;
    return {
      ...(raw as unknown as DrugEntity),
      id: String(raw.id || d.id),
    };
  });

  const favorites: Record<string, DrugFavoriteItem> = {};
  favsSnap.docs.forEach((d) => {
    const data = d.data() as DrugFavoriteItem;
    favorites[data.drugId || d.id] = data;
  });

  const notes: Record<string, DrugNoteItem> = {};
  notesSnap.docs.forEach((d) => {
    const data = d.data() as DrugNoteItem;
    notes[data.drugId || d.id] = data;
  });

  const simulations: SavedSimulationItem[] = simsSnap.docs.map((d) => d.data() as SavedSimulationItem);

  return { customDrugs, favorites, notes, simulations };
}

export async function saveCustomDrugToCloud(uid: string, drug: DrugEntity): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeId = sanitizeId(drug.id, 'drug');
  const path = `users/${safeUid}/customDrugs/${safeId}`;
  const docRef = doc(db, 'users', safeUid, 'customDrugs', safeId);

  try {
    const existingSnap = await getDoc(docRef);
    const { payload } = buildFirestoreCustomDrugPayload(
      safeUid,
      { ...drug, id: safeId },
      existingSnap.exists(),
      existingSnap.exists() ? existingSnap.data().createdAt : undefined
    );
    if (existingSnap.exists()) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateCustomDrugSimulationInCloud(
  uid: string,
  drug: DrugEntity,
  simulation: CustomMolecularSimulation,
  cellBiochemSteps?: string
): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeId = sanitizeId(drug.id, 'drug');
  const path = `users/${safeUid}/customDrugs/${safeId}`;
  const docRef = doc(db, 'users', safeUid, 'customDrugs', safeId);

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      const { payload } = buildFirestoreCustomDrugPayload(
        safeUid,
        {
          ...drug,
          id: safeId,
          customSimulation: simulation,
          cellBiochemSteps: cellBiochemSteps || drug.cellBiochemSteps,
        },
        false
      );
      await setDoc(docRef, payload);
      return;
    }

    await updateDoc(docRef, {
      customSimulation: serializeCustomSimulation(simulation),
      cellBiochemSteps: clampStr(cellBiochemSteps ?? drug.cellBiochemSteps, 1400, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCustomDrugFromCloud(uid: string, drugId: string): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeId = sanitizeId(drugId, 'drug');
  const path = `users/${safeUid}/customDrugs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'customDrugs', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function setFavoriteInCloud(
  uid: string,
  drug: DrugEntity,
  isFavorite: boolean
): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeId = sanitizeId(drug.id, 'drug');
  const path = `users/${safeUid}/favorites/${safeId}`;
  const docRef = doc(db, 'users', safeUid, 'favorites', safeId);

  try {
    if (!isFavorite) {
      await deleteDoc(docRef);
      return;
    }
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        drugName: clampStr(drug.name, 160),
        therapeuticArea: clampStr(String(drug.therapeuticArea), 64, 'OUTROS_CLINICOS'),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ownerId: safeUid,
        drugId: safeId,
        drugName: clampStr(drug.name, 160),
        therapeuticArea: clampStr(String(drug.therapeuticArea), 64, 'OUTROS_CLINICOS'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveDrugNoteInCloud(uid: string, note: DrugNoteItem): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeId = sanitizeId(note.drugId, 'drug');
  const path = `users/${safeUid}/drugNotes/${safeId}`;
  const docRef = doc(db, 'users', safeUid, 'drugNotes', safeId);

  try {
    const existingSnap = await getDoc(docRef);
    const body = {
      drugName: clampStr(note.drugName, 160, 'Fármaco'),
      content: clampStr(note.content, 4000, ''),
      clinicalPearls: clampStr(note.clinicalPearls, 1200, ''),
      studyMastery: note.studyMastery || 'EM_ESTUDO',
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(docRef, body);
    } else {
      await setDoc(docRef, {
        ...body,
        ownerId: safeUid,
        drugId: safeId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveSimulationInCloud(uid: string, sim: SavedSimulationItem): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeId = sanitizeId(sim.simId, 'sim');
  const path = `users/${safeUid}/savedSimulations/${safeId}`;
  const docRef = doc(db, 'users', safeUid, 'savedSimulations', safeId);

  try {
    const existingSnap = await getDoc(docRef);
    const body = {
      title: clampStr(sim.title, 160, 'Simulação PK'),
      drugId: clampStr(sim.drugId, 128),
      drugName: clampStr(sim.drugName, 160),
      organId: clampStr(sim.organId, 64, 'FIGADO'),
      doseFactor: Math.max(0.25, Math.min(5, Number(sim.doseFactor) || 1)),
      multiDose: Boolean(sim.multiDose),
      intervalHours: Math.max(1, Math.min(168, Number(sim.intervalHours) || 12)),
      coadministeredDrugId: clampStr(sim.coadministeredDrugId, 128, ''),
      clinicalNote: clampStr(sim.clinicalNote, 800, ''),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(docRef, body);
    } else {
      await setDoc(docRef, {
        ...body,
        ownerId: safeUid,
        simId: safeId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteSimulationFromCloud(uid: string, simId: string): Promise<void> {
  const safeUid = sanitizeId(uid, 'user');
  const safeId = sanitizeId(simId, 'sim');
  const path = `users/${safeUid}/savedSimulations/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'savedSimulations', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
