import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 p-3.5 rounded-xl border shadow-lg backdrop-blur-md text-xs md:text-sm font-semibold transition-all animate-bounceIn ${
            t.type === 'success'
              ? 'bg-slate-900/95 text-white border-emerald-500/50'
              : t.type === 'error'
              ? 'bg-slate-900/95 text-white border-red-500/50'
              : 'bg-slate-900/95 text-white border-blue-500/50'
          }`}
        >
          {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
          {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
          {t.type === 'info' && <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};
