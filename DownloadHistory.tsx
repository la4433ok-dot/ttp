import React, { useState } from 'react';
import { HistoryItem, Language } from '../types';
import { getTranslation } from '../data/translations';
import { getPlatformBadgeInfo } from '../utils/urlParser';
import { History, Trash2, ArrowUpRight, Clock, Film, Eye } from 'lucide-react';

interface DownloadHistoryProps {
  items: HistoryItem[];
  language: Language;
  onSelectUrl: (url: string) => void;
  onClearHistory: () => void;
  onDeleteItem: (id: string) => void;
}

export const DownloadHistory: React.FC<DownloadHistoryProps> = ({
  items,
  language,
  onSelectUrl,
  onClearHistory,
  onDeleteItem,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto my-8 p-6 text-center bg-gray-50 dark:bg-slate-900/50 border border-dashed border-gray-200 dark:border-slate-800 rounded-2xl">
        <History className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {getTranslation(language, 'noHistory')}
        </p>
      </div>
    );
  }

  const formatRelativeTime = (timestamp: number) => {
    const diffSecs = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSecs < 60) return 'Just now';
    if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
    if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
    return `${Math.floor(diffSecs / 86400)}d ago`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto my-10 pt-6 border-t border-gray-200 dark:border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>{getTranslation(language, 'recentDownloads')}</span>
        </h3>

        <button
          onClick={onClearHistory}
          className="text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{getTranslation(language, 'clearHistory')}</span>
        </button>
      </div>

      <div className="space-y-2">
        {items.map((item) => {
          const badge = getPlatformBadgeInfo(item.platform);
          const isHovered = hoveredId === item.id;
          return (
            <div
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="relative group flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-blue-500/50 transition-all gap-3"
            >
              {/* Popover Thumbnail Preview */}
              {isHovered && item.thumbnail && (
                <div className="absolute bottom-full left-2 mb-3 w-64 sm:w-72 p-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-2xl z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-950 mb-2 border border-slate-100 dark:border-slate-800 shadow-inner">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop';
                      }}
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/80 text-white backdrop-blur-md border border-white/10 flex items-center gap-1.5 shadow-sm">
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.bg.includes('red') ? 'bg-red-500' : 'bg-blue-500'}`} />
                      {badge.name}
                    </div>
                  </div>

                  <h5 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                    {item.title}
                  </h5>

                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400">
                      <Eye className="w-3.5 h-3.5" />
                      Quick Preview
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                      Click to load
                    </span>
                  </div>

                  {/* Arrow Indicator */}
                  <div className="absolute top-full left-6 -mt-1.5 w-3 h-3 bg-white dark:bg-slate-900 border-b border-r border-slate-200 dark:border-slate-700 rotate-45"></div>
                </div>
              )}

              <div
                onClick={() => onSelectUrl(item.url)}
                className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
              >
                <div className="relative w-12 h-12 rounded-lg bg-slate-800 overflow-hidden flex-shrink-0 border border-gray-200 dark:border-slate-700">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <Film className="w-5 h-5" />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <h4 className="text-xs md:text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {item.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    <span className={`px-1.5 py-0.2 rounded border text-[10px] font-medium ${badge.bg}`}>
                      {badge.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => onSelectUrl(item.url)}
                  className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  title="Re-open video link"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  title="Delete item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
