import React from 'react';
import { Clipboard, X, Search, Loader2 } from 'lucide-react';
import { Language, PlatformType } from '../types';
import { getTranslation } from '../data/translations';
import { detectPlatform, getPlatformBadgeInfo } from '../utils/urlParser';

interface SearchInputProps {
  url: string;
  onChangeUrl: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  language: Language;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  autoPaste?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  url,
  onChangeUrl,
  onSubmit,
  isLoading,
  language,
  onToast,
  autoPaste = true,
}) => {
  const currentPlatform: PlatformType = detectPlatform(url);
  const platformBadge = getPlatformBadgeInfo(currentPlatform);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChangeUrl(text);
        onToast(getTranslation(language, 'copiedClipboard'), 'success');
      }
    } catch (err) {
      onToast(getTranslation(language, 'clipboardDenied'), 'error');
    }
  };

  const handleInputClick = async () => {
    if (!autoPaste) return;
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim().length > 0) {
        const trimmed = text.trim();
        if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
          if (trimmed !== url.trim()) {
            onChangeUrl(trimmed);
            onToast(getTranslation(language, 'copiedClipboard'), 'success');
          }
        }
      }
    } catch (err) {
      // Handle clipboard permission errors gracefully
    }
  };

  const handleClear = () => {
    onChangeUrl('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSubmit();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-10">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl shadow-slate-200/60 dark:shadow-none transition-all">
        <div className="flex flex-col md:flex-row items-center gap-3">
          
          {/* Input Area */}
          <div className="relative flex-1 flex items-center w-full px-4 py-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 focus-within:border-blue-500 rounded-xl transition-all">
            <Search className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
            
            <input
              type="text"
              value={url}
              onChange={(e) => onChangeUrl(e.target.value)}
              onClick={handleInputClick}
              onKeyDown={handleKeyDown}
              placeholder={getTranslation(language, 'placeholder')}
              className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none text-sm md:text-base py-2 font-medium"
            />

            {/* Platform Badge Indicator */}
            {currentPlatform !== 'unknown' && url.trim().length > 5 && (
              <span className={`text-xs px-2.5 py-0.5 rounded-md border font-semibold ml-2 flex-shrink-0 hidden sm:inline-block ${platformBadge.bg}`}>
                {platformBadge.name}
              </span>
            )}

            {/* Quick Actions */}
            <div className="flex items-center gap-1 ml-2">
              {url && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title={getTranslation(language, 'clear')}
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={handlePaste}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title={getTranslation(language, 'paste')}
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{getTranslation(language, 'paste')}</span>
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading}
            className="w-full md:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{getTranslation(language, 'processing')}</span>
              </>
            ) : (
              <>
                <span>Analyze Video</span>
                <Search className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
