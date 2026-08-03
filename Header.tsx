import React from 'react';
import { Download, Moon, Sun, Globe } from 'lucide-react';
import { AppSettings, Language } from '../types';
import { getTranslation } from '../data/translations';

interface HeaderProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onOpenSettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const toggleTheme = () => {
    onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const toggleLanguage = () => {
    onUpdateSettings({ language: settings.language === 'bn' ? 'en' : 'bn' });
  };

  return (
    <header className="flex items-center justify-between py-4 mb-8 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 bg-cyan-600 dark:bg-cyan-500 rounded-lg flex items-center justify-center text-white shadow-sm">
          <Download className="w-5 h-5 stroke-[2.5]" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">
            TikTok Downloader<span className="text-cyan-500">PRO</span>
          </span>
          <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-emerald-200 dark:border-emerald-800 hidden sm:inline-block">
            TikTok Ready
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
          title="Switch Language"
        >
          <Globe className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          <span>{settings.language === 'bn' ? '🇧🇩 বাংলা' : '🇬🇧 English'}</span>
        </button>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
          title={getTranslation(settings.language, 'darkMode')}
        >
          {settings.theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>
      </div>
    </header>
  );
};
