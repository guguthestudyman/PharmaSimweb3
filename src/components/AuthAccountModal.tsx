import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Link2,
  Loader2,
  LogIn,
  LogOut,
  MailCheck,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  linkCurrentUserWithEmailPassword,
  linkCurrentUserWithGoogle,
  mapAuthErrorToPortuguese,
  registerWithEmail,
  reloadCurrentUser,
  resendCurrentVerificationEmail,
  signInWithEmail,
  signInWithGooglePopup,
  signOutFirebase,
} from '../services/firebase';
import { usePharma } from '../context/PharmaContext';
import type { StudyRole } from '../types/pharma';

const STUDY_ROLE_LABELS: { id: StudyRole; label: string }[] = [
  { id: 'ESTUDANTE', label: 'Estudante de Saúde' },
  { id: 'RESIDENTE', label: 'Residente / Interno' },
  { id: 'CLINICO', label: 'Clínico / Prescritor' },
  { id: 'DOCENTE', label: 'Docente / Pesquisador' },
];

export const AuthAccountModal: React.FC = () => {
  const {
    showAuthModal,
    closeAuthModal,
    authUser,
    userProfile,
    updateStudyProfile,
    customDrugsCount,
    favoritesCount,
    notesCount,
    savedSimulationsCount,
    showToast,
  } = usePharma();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [linkPassword, setLinkPassword] = useState('');
  const [showLinkPasswordBox, setShowLinkPasswordBox] = useState(false);
  const [editingName, setEditingName] = useState('');

  if (!showAuthModal) return null;

  const providerIds = authUser?.providerData.map((p) => p.providerId) ?? [];
  const hasGoogleLinked = providerIds.includes('google.com');
  const hasPasswordLinked = providerIds.includes('password');

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await signInWithGooglePopup();
      showToast('Sessão conectada com Google e sincronizada no Firestore.');
      closeAuthModal();
    } catch (err) {
      setErrorMsg(mapAuthErrorToPortuguese(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      setErrorMsg('Informe um e-mail válido e uma senha com pelo menos 6 caracteres.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      if (mode === 'login') {
        const res = await signInWithEmail(email, password);
        if (!res.user.emailVerified) {
          setInfoMsg(
            'Login realizado! Confirme seu e-mail para ativar a sincronização privada na nuvem ou vincule sua conta Google abaixo.'
          );
        } else {
          showToast('Conta conectada com sucesso.');
          closeAuthModal();
        }
      } else {
        await registerWithEmail(email, password, displayName);
        setInfoMsg(
          'Conta criada! Enviamos um link de confirmação para o seu e-mail. Você também pode vincular sua conta Google em Conta & Segurança para ativar o Firestore imediatamente.'
        );
      }
    } catch (err) {
      setErrorMsg(mapAuthErrorToPortuguese(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLinkGoogle = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await linkCurrentUserWithGoogle();
      setInfoMsg('Conta Google vinculada com sucesso! Sincronização privada no Firestore ativa.');
      showToast('Conta vinculada ao Google.');
    } catch (err) {
      setErrorMsg(mapAuthErrorToPortuguese(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLinkEmailPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (linkPassword.length < 6) {
      setErrorMsg('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await linkCurrentUserWithEmailPassword(linkPassword);
      setLinkPassword('');
      setShowLinkPasswordBox(false);
      setInfoMsg('Credencial de E-mail/Senha vinculada à sua conta atual.');
    } catch (err) {
      setErrorMsg(mapAuthErrorToPortuguese(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await resendCurrentVerificationEmail();
      setInfoMsg('E-mail de verificação reenviado! Após confirmar, clique em "Já verifiquei".');
    } catch (err) {
      setErrorMsg(mapAuthErrorToPortuguese(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshSession = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const updated = await reloadCurrentUser();
      if (updated?.emailVerified) {
        setInfoMsg('E-mail verificado! Sincronizando dados privados no Firestore...');
        showToast('E-mail verificado com sucesso.');
      } else {
        setInfoMsg('Ainda aguardando confirmação do link de verificação no e-mail.');
      }
    } catch (err) {
      setErrorMsg(mapAuthErrorToPortuguese(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutFirebase();
      showToast('Sessão encerrada.');
      closeAuthModal();
    } catch (err) {
      setErrorMsg(mapAuthErrorToPortuguese(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--cyan-accent)]" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              {authUser ? 'Conta & Segurança' : 'Entrar ou Criar Conta'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)]"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {!authUser ? (
            <>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Salve seus fármacos adicionados por IA, animações moleculares exclusivas,
                favoritos, notas de estudo e simulações PK de forma privada na nuvem.
              </p>

              {/* Google Primary Sign-In */}
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleSignIn()}
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--cyan-accent)] px-4 text-xs font-bold text-[#07111C] transition hover:brightness-110 disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                <span>Continuar com Google</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                <div className="h-px flex-1 bg-[var(--border-subtle)]" />
                <span>ou usar E-mail e Senha</span>
                <div className="h-px flex-1 bg-[var(--border-subtle)]" />
              </div>

              {/* Login / Register Switcher */}
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                    mode === 'login'
                      ? 'bg-[var(--bg-surface)] text-[var(--cyan-accent)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Entrar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                    mode === 'register'
                      ? 'bg-[var(--bg-surface)] text-[var(--cyan-accent)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Criar conta</span>
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {mode === 'register' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                      Nome completo ou identificação clínica
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Ex: Dra. Ana Clara / Acadêmico Med"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                    E-mail
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@instituicao.edu.br"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                    Senha (mínimo 6 caracteres)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-xs font-bold text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)] disabled:opacity-50"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{mode === 'login' ? 'Entrar com E-mail' : 'Criar Conta com E-mail'}</span>
                </button>
              </form>
            </>
          ) : (
            <>
              {/* Account Header Card */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
                <div className="min-w-0">
                  <p className="font-display truncate text-sm font-bold text-[var(--text-primary)]">
                    {userProfile?.displayName || authUser.displayName || authUser.email}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">{authUser.email}</p>
                  <div className="mt-1 flex items-center gap-2 text-[11px]">
                    {authUser.emailVerified ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        E-mail verificado · Nuvem ativa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Verificação pendente
                      </span>
                    )}
                  </div>
                </div>
                <UserCheck className="h-7 w-7 shrink-0 text-[var(--cyan-accent)]" />
              </div>

              {!authUser.emailVerified && (
                <div className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
                  <p className="font-semibold text-amber-500">
                    Para proteger seus dados privados no Firestore, confirme seu e-mail ou vincule sua
                    conta Google abaixo.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleResendVerification()}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-amber-500/20"
                    >
                      <MailCheck className="h-3.5 w-3.5" />
                      <span>Reenviar e-mail</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRefreshSession()}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-[#07111C]"
                    >
                      <span>Já verifiquei</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Study Profile Settings */}
              <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3.5">
                <h3 className="text-xs font-bold text-[var(--cyan-accent)]">Perfil Acadêmico & Clínico</h3>
                <div className="flex flex-wrap gap-1.5">
                  {STUDY_ROLE_LABELS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => void updateStudyProfile({ studyRole: r.id })}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                        (userProfile?.studyRole ?? 'ESTUDANTE') === r.id
                          ? 'border-[var(--cyan-accent)] bg-cyan-500/20 text-[var(--cyan-accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    placeholder={userProfile?.displayName || 'Alterar nome exibido...'}
                    className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--cyan-accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!editingName.trim()}
                    onClick={() => {
                      void updateStudyProfile({ displayName: editingName.trim() });
                      setEditingName('');
                    }}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--cyan-accent)] disabled:opacity-40"
                  >
                    Salvar
                  </button>
                </div>
              </div>

              {/* Conta & Segurança: Linked Providers */}
              <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3.5">
                <h3 className="text-xs font-bold text-[var(--text-primary)]">
                  Vínculos de Autenticação (Conta & Segurança)
                </h3>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">Conta Google</span>
                  {hasGoogleLinked ? (
                    <span className="font-semibold text-emerald-500">Vinculado ✓</span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleLinkGoogle()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cyan-accent)] px-3 py-1 text-[11px] font-bold text-[#07111C]"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Vincular ao e-mail do Google</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">E-mail & Senha</span>
                  {hasPasswordLinked ? (
                    <span className="font-semibold text-emerald-500">Vinculado ✓</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowLinkPasswordBox((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>Definir senha</span>
                    </button>
                  )}
                </div>

                {showLinkPasswordBox && !hasPasswordLinked && (
                  <form onSubmit={handleLinkEmailPassword} className="flex gap-2 pt-1">
                    <input
                      type="password"
                      minLength={6}
                      required
                      value={linkPassword}
                      onChange={(e) => setLinkPassword(e.target.value)}
                      placeholder="Nova senha (mín. 6 caracteres)"
                      className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="rounded-lg bg-[var(--cyan-accent)] px-3 py-1.5 text-xs font-bold text-[#07111C]"
                    >
                      Vincular
                    </button>
                  </form>
                )}
              </div>

              {/* Cloud Counters */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-2">
                  <p className="font-mono-code text-base font-bold tabular-nums text-[var(--cyan-accent)]">
                    {customDrugsCount}
                    <span className="text-[10px] font-normal text-[var(--text-muted)]">/1000</span>
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">Fármacos</p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-2">
                  <p className="font-mono-code text-base font-bold tabular-nums text-amber-500">
                    {favoritesCount}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">Favoritos</p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-2">
                  <p className="font-mono-code text-base font-bold tabular-nums text-emerald-500">
                    {notesCount}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">Notas</p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-2">
                  <p className="font-mono-code text-base font-bold tabular-nums text-purple-400">
                    {savedSimulationsCount}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">Simulações</p>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 text-xs font-bold text-red-500 transition hover:bg-red-500/20"
              >
                <LogOut className="h-4 w-4" />
                <span>Sair da Conta</span>
              </button>
            </>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-500">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
