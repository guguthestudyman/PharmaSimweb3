import React from 'react';
import {
  Accessibility,
  BookOpen,
  FlaskConical,
  Home,
  LogIn,
  Microscope,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Table2,
} from 'lucide-react';
import { AddDrugAiDialog } from './components/AddDrugAiDialog';
import { AuthAccountModal } from './components/AuthAccountModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StudyAndCasesDrawer } from './components/StudyAndCasesDrawer';
import { PharmaProvider, usePharma } from './context/PharmaContext';
import { ComparativeTableScreen } from './screens/ComparativeTableScreen';
import { HepatocyteScreen } from './screens/HepatocyteScreen';
import { HomeScreen } from './screens/HomeScreen';
import { TargetCellsScreen } from './screens/TargetCellsScreen';
import { VirtualBodyScreen } from './screens/VirtualBodyScreen';
import type { MainDestinationId } from './types/pharma';

const DESTINATIONS: { id: MainDestinationId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Início', Icon: Home },
  { id: 'simulator', label: 'Corpo PK', Icon: Accessibility },
  { id: 'cells', label: 'Alvos', Icon: Microscope },
  { id: 'hepatocyte', label: 'Hepatócito', Icon: FlaskConical },
  { id: 'table', label: 'Tabela', Icon: Table2 },
];

const PharmaSimShell: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    selectedDrug,
    isDarkTheme,
    toggleTheme,
    openAiDialog,
    openAuthModal,
    openStudyDrawer,
    authUser,
    userProfile,
    toastMessage,
  } = usePharma();

  const accountLabel = authUser
    ? (userProfile?.displayName || authUser.displayName || authUser.email?.split('@')[0] || 'Conta')
        .split(' ')[0]
    : 'Entrar';

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg-void)] text-[var(--text-primary)]">
      {/* Top App Bar */}
      <header className="pt-safe shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/assets/pharma_icon_fg_1796323620439.jpg"
              alt="PharmaSim"
              className="h-8 w-8 shrink-0 rounded-lg border border-cyan-500/40 object-cover"
            />
            <span className="font-display truncate text-base font-bold sm:text-lg">
              {selectedDrug ? `PharmaSim · ${selectedDrug.name}` : 'PharmaSim'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <PWAInstallButton />

            <button
              type="button"
              onClick={() => openStudyDrawer('notes')}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--cyan-accent)]"
              aria-label="Estudo, Casos e Favoritos"
              title="Estudo, Casos Clínicos e Favoritos"
            >
              <BookOpen className="h-4 w-4 text-[var(--cyan-accent)]" />
              <span className="hidden sm:inline">Estudo</span>
            </button>

            <button
              type="button"
              onClick={openAuthModal}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition ${
                authUser?.emailVerified
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                  : 'border-cyan-500/40 bg-cyan-500/15 text-[var(--cyan-accent)]'
              }`}
              aria-label={authUser ? 'Conta & Segurança' : 'Entrar ou Criar Conta'}
              title={authUser ? 'Conta & Segurança' : 'Entrar ou Criar Conta'}
            >
              {authUser ? (
                <ShieldCheck className="h-4 w-4 shrink-0" />
              ) : (
                <LogIn className="h-4 w-4 shrink-0" />
              )}
              <span className="max-w-[84px] truncate">{accountLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--cyan-accent)] transition hover:brightness-110"
              aria-label="Alternar tema claro/escuro"
              title="Alternar tema claro/escuro"
            >
              {isDarkTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Body Layout: Desktop Left Rail + Main Viewport */}
      <div className="flex min-h-0 flex-1">
        {/* Tablet / Desktop Left Rail */}
        <nav
          aria-label="Navegação principal"
          className="hidden w-20 shrink-0 flex-col items-center gap-2 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] py-3 md:flex"
        >
          {DESTINATIONS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-16 flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-cyan-500/20 text-[var(--cyan-accent)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Screen Viewport */}
        <main className="relative min-h-0 flex-1 overflow-y-auto">
          {activeTab === 'home' && <HomeScreen />}
          {activeTab === 'simulator' && <VirtualBodyScreen />}
          {activeTab === 'cells' && <TargetCellsScreen />}
          {activeTab === 'hepatocyte' && <HepatocyteScreen />}
          {activeTab === 'table' && <ComparativeTableScreen />}
        </main>
      </div>

      {/* Floating Action Button (DrugBank + Gemini AI) */}
      <button
        type="button"
        onClick={() => openAiDialog()}
        className="fixed bottom-20 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00E5FF] text-[#06111C] shadow-lg shadow-cyan-500/30 transition hover:scale-105 hover:brightness-110 md:bottom-6 md:right-6"
        aria-label="Adicionar fármaco com DrugBank + IA"
        title="Adicionar fármaco com DrugBank + IA"
      >
        <Sparkles className="h-5 w-5" />
      </button>

      {/* Mobile / iPhone Bottom Navigation Bar */}
      <nav
        aria-label="Navegação inferior"
        className="pb-safe shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] md:hidden"
      >
        <div className="grid h-16 grid-cols-5">
          {DESTINATIONS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
                  active ? 'text-[var(--cyan-accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-xl transition ${
                    active ? 'bg-cyan-500/20' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Action Toast */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[var(--cyan-accent)]/50 bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-xl md:bottom-8">
          {toastMessage}
        </div>
      )}

      <AddDrugAiDialog />
      <AuthAccountModal />
      <StudyAndCasesDrawer />
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <PharmaProvider>
        <PharmaSimShell />
      </PharmaProvider>
    </ErrorBoundary>
  );
}

export default App;
