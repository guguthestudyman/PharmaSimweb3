import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="flex items-center justify-center gap-2 border-b border-amber-500/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Modo Offline — Atlas, simulações e catálogo funcionam sem internet (DrugBank IA requer conexão).</span>
    </div>
  );
};
