import React, { useState, useRef } from 'react';
import {
  ListPlus, Play, CheckCircle2, AlertCircle, Loader2, Download,
  Trash2, X, RefreshCw, Film, Music, Check, Layers, ArrowRight, Pause, CornerDownLeft
} from 'lucide-react';
import { VideoMetadata, DownloadFormat, PlatformType, AppSettings } from '../App';

export interface BatchItem {
  id: string;
  url: string;
  platform: PlatformType;
  status: 'pending' | 'parsing' | 'ready' | 'error';
  downloadStatus: 'idle' | 'downloading' | 'completed' | 'failed';
  metadata: VideoMetadata | null;
  selectedFormat: DownloadFormat | null;
  error?: string;
}

interface BatchDownloaderProps {
  settings: AppSettings;
  addToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  detectPlatform: (url: string) => PlatformType;
  getPlatformBadgeInfo: (platform: PlatformType) => { name: string; bg: string };
  getTranslation: (lang: 'bn' | 'en', key: any) => string;
}

export const BatchDownloader: React.FC<BatchDownloaderProps> = ({
  settings,
  addToast,
  detectPlatform,
  getPlatformBadgeInfo,
  getTranslation,
}) => {
  const [inputText, setInputText] = useState<string>('');
  const [queue, setQueue] = useState<BatchItem[]>([]);
  const [isProcessingBatch, setIsProcessingBatch] = useState<boolean>(false);
  const [isDownloadingBatch, setIsDownloadingBatch] = useState<boolean>(false);
  const [downloadMode, setDownloadMode] = useState<'video' | 'audio'>('video');
  const abortProcessingRef = useRef<boolean>(false);

  // Extract URLs from inputText
  const handleAddUrlsToQueue = () => {
    const lines = inputText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && (l.startsWith('http://') || l.startsWith('https://')));

    if (lines.length === 0) {
      addToast(
        settings.language === 'bn'
          ? 'কোনো বৈধ লিঙ্ক পাওয়া যায়নি! প্রতিটি লাইনে সঠিক HTTP/HTTPS লিঙ্ক লিখুন।'
          : 'No valid URLs found! Enter valid HTTP/HTTPS URLs on separate lines.',
        'error'
      );
      return;
    }

    const newItems: BatchItem[] = lines.map((url, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
      url,
      platform: detectPlatform(url),
      status: 'pending',
      downloadStatus: 'idle',
      metadata: null,
      selectedFormat: null,
    }));

    setQueue((prev) => [...prev, ...newItems]);
    setInputText('');
    addToast(
      settings.language === 'bn'
        ? `${newItems.length} টি লিঙ্ক কিউতে যোগ করা হয়েছে`
        : `Added ${newItems.length} URLs to queue`,
      'success'
    );
  };

  // Parse single item
  const parseSingleItem = async (item: BatchItem): Promise<BatchItem> => {
    try {
      const res = await fetch('/api/parse-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: item.url }),
      });

      if (!res.ok) throw new Error('Parse error');
      const data: VideoMetadata = await res.json();

      // Default select video format or audio format
      let bestFormat: DownloadFormat | null = null;
      if (data.formats && data.formats.length > 0) {
        const matchingType = data.formats.filter((f) => f.type === downloadMode);
        bestFormat = matchingType.length > 0 ? matchingType[0] : data.formats[0];
      }

      return {
        ...item,
        status: 'ready',
        metadata: data,
        selectedFormat: bestFormat,
      };
    } catch (err: any) {
      return {
        ...item,
        status: 'error',
        error: settings.language === 'bn' ? 'ভিডিও লিঙ্ক অ্যানালাইজ করা যায়নি' : 'Failed to parse video',
      };
    }
  };

  // Start processing all pending items in queue sequentially
  const handleStartProcessingQueue = async () => {
    if (isProcessingBatch) return;
    const pendingItems = queue.filter((i) => i.status === 'pending' || i.status === 'error');

    if (pendingItems.length === 0) {
      addToast(
        settings.language === 'bn' ? 'প্রসেস করার মতো কোনো পেন্ডিং লিঙ্ক নেই' : 'No pending links to process',
        'info'
      );
      return;
    }

    setIsProcessingBatch(true);
    abortProcessingRef.current = false;

    addToast(
      settings.language === 'bn' ? 'ব্যাচ প্রসেসিং শুরু হয়েছে...' : 'Batch processing started...',
      'info'
    );

    for (const item of pendingItems) {
      if (abortProcessingRef.current) break;

      // Set parsing status
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'parsing' } : q))
      );

      const updatedItem = await parseSingleItem(item);

      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? updatedItem : q))
      );

      // Short delay between parsing requests
      await new Promise((r) => setTimeout(r, 600));
    }

    setIsProcessingBatch(false);
    addToast(
      settings.language === 'bn' ? 'ব্যাচ অ্যানালাইসিস সম্পূর্ণ হয়েছে' : 'Batch analysis completed',
      'success'
    );
  };

  const handleStopProcessing = () => {
    abortProcessingRef.current = true;
    setIsProcessingBatch(false);
    addToast(
      settings.language === 'bn' ? 'ব্যাচ প্রসেসিং স্থগিত করা হয়েছে' : 'Batch processing stopped',
      'info'
    );
  };

  // Download individual file via blob or proxy
  const downloadSingleItem = async (item: BatchItem): Promise<boolean> => {
    if (!item.selectedFormat || !item.metadata) return false;

    if (item.platform !== 'tiktok' && item.metadata.platform !== 'tiktok') {
      addToast(
        settings.language === 'bn'
          ? 'ব্যাচ ডাউনলোডার শুধুমাত্র টিকটক (TikTok) ভিডিও সাপোর্ট করে। অন্যান্য সাইট প্রিভিউ মোডে রয়েছে।'
          : 'Batch download is restricted to TikTok videos. Non-TikTok links are preview only.',
        'error'
      );
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, downloadStatus: 'failed', error: 'TikTok only' } : q))
      );
      return false;
    }

    try {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, downloadStatus: 'downloading' } : q))
      );

      const response = await fetch(item.selectedFormat.url, { headers: { Accept: '*/*' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const cleanTitle = item.metadata.title.replace(/[^a-zA-Z0-9 Bengali\-_ ]/g, '').trim() || 'video';
      const cleanQuality = (item.selectedFormat.quality || 'HD').replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `${cleanTitle}_${cleanQuality}.${item.selectedFormat.format || 'mp4'}`;

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);

      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, downloadStatus: 'completed' } : q))
      );
      return true;
    } catch (err) {
      console.error('Batch item download failed, fallback to direct open:', err);
      // Fallback
      const link = document.createElement('a');
      link.href = item.selectedFormat.url;
      link.target = '_blank';
      link.download = `${item.metadata.title}.${item.selectedFormat.format || 'mp4'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, downloadStatus: 'completed' } : q))
      );
      return true;
    }
  };

  // Download all ready items sequentially
  const handleDownloadAllReady = async () => {
    if (isDownloadingBatch) return;
    const readyItems = queue.filter((i) => i.status === 'ready' && i.selectedFormat && i.downloadStatus !== 'completed');

    if (readyItems.length === 0) {
      addToast(
        settings.language === 'bn'
          ? 'ডাউনলোড করার জন্য কোনো প্রস্তুত ভিডিও নেই'
          : 'No ready videos to download',
        'info'
      );
      return;
    }

    setIsDownloadingBatch(true);
    addToast(
      settings.language === 'bn' ? 'সকল ভিডিও ক্রমান্বয়ে ডাউনলোড হচ্ছে...' : 'Downloading ready videos sequentially...',
      'info'
    );

    for (const item of readyItems) {
      await downloadSingleItem(item);
      // 1.5 second gap between downloads to prevent browser blocking multiple popups
      await new Promise((r) => setTimeout(r, 1500));
    }

    setIsDownloadingBatch(false);
    addToast(
      settings.language === 'bn' ? 'সকল ভিডিও ডাউনলোড সম্পন্ন!' : 'All downloads completed!',
      'success'
    );
  };

  // Format selection change
  const handleFormatChange = (itemId: string, formatId: string) => {
    setQueue((prev) =>
      prev.map((q) => {
        if (q.id === itemId && q.metadata) {
          const selected = q.metadata.formats.find((f) => f.id === formatId) || null;
          return { ...q, selectedFormat: selected };
        }
        return q;
      })
    );
  };

  const removeItem = (id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
  };

  const clearQueue = () => {
    setQueue([]);
    addToast(
      settings.language === 'bn' ? 'ব্যাচ তালিকা মুছে ফেলা হয়েছে' : 'Batch queue cleared',
      'info'
    );
  };

  // Preferred format mode switch updates ready items
  const handleDownloadModeChange = (mode: 'video' | 'audio') => {
    setDownloadMode(mode);
    setQueue((prev) =>
      prev.map((q) => {
        if (q.metadata && q.metadata.formats) {
          const matched = q.metadata.formats.filter((f) => f.type === mode);
          return {
            ...q,
            selectedFormat: matched.length > 0 ? matched[0] : q.metadata.formats[0],
          };
        }
        return q;
      })
    );
  };

  const totalCount = queue.length;
  const readyCount = queue.filter((q) => q.status === 'ready').length;
  const completedCount = queue.filter((q) => q.downloadStatus === 'completed').length;

  return (
    <div className="w-full max-w-3xl mx-auto mb-10 space-y-6">
      
      {/* Input Box Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl shadow-slate-200/60 dark:shadow-none transition-all">
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {settings.language === 'bn' ? 'ব্যাচ ডাউনলোড মোড (একসাথে একাধিক লিংক)' : 'Batch Download Mode'}
            </h3>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            Multi-URL Support
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          {settings.language === 'bn'
            ? 'ইউটিউব, ফেসবুক, টিকটক বা ইনস্টাগ্রামের একাধিক লিংক আলাদা লাইনে পেস্ট করুন।'
            : 'Paste multiple video links from YouTube, Facebook, TikTok, or Instagram (one per line).'}
        </p>

        {/* Textarea */}
        <div className="relative mb-4">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={5}
            placeholder={
              settings.language === 'bn'
                ? `প্রতিটি লাইনে একটি করে লিংক পেস্ট করুন...\nউদাহরণ:\nhttps://www.tiktok.com/@user/video/123\nhttps://www.youtube.com/watch?v=abc\nhttps://www.facebook.com/watch/?v=xyz`
                : `Paste multiple URLs (one per line)...\nExample:\nhttps://www.tiktok.com/@user/video/123\nhttps://www.youtube.com/watch?v=abc\nhttps://www.facebook.com/watch/?v=xyz`
            }
            className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
          />

          <div className="flex items-center justify-between text-xs text-slate-400 mt-1 px-1">
            <span>
              {inputText.split('\n').filter((l) => l.trim().startsWith('http')).length}{' '}
              {settings.language === 'bn' ? 'টি লিংক শনাক্ত করা হয়েছে' : 'valid URLs detected'}
            </span>
            <button
              type="button"
              onClick={async () => {
                try {
                  const clip = await navigator.clipboard.readText();
                  if (clip) {
                    setInputText((prev) => (prev ? `${prev}\n${clip}` : clip));
                    addToast(settings.language === 'bn' ? 'ক্লিপবোর্ড থেকে লিঙ্ক পেস্ট করা হয়েছে' : 'Pasted from clipboard', 'success');
                  }
                } catch (e) {
                  addToast(settings.language === 'bn' ? 'ক্লিপবোর্ড পারমিশন প্রয়োজন' : 'Clipboard permission required', 'error');
                }
              }}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <CornerDownLeft className="w-3 h-3" />
              <span>{settings.language === 'bn' ? 'ক্লিপবোর্ড যুক্ত করুন' : 'Append Clipboard'}</span>
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleAddUrlsToQueue}
            disabled={!inputText.trim()}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <ListPlus className="w-4 h-4 text-blue-400" />
            <span>{settings.language === 'bn' ? 'কিউতে (Queue) যোগ করুন' : 'Add to Queue'}</span>
          </button>

          {/* Download Preference selector */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleDownloadModeChange('video')}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                downloadMode === 'video' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>{settings.language === 'bn' ? 'এইচডি ভিডিও (MP4)' : 'HD Video (MP4)'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadModeChange('audio')}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                downloadMode === 'audio' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>{settings.language === 'bn' ? 'অডিও (MP3)' : 'Audio (MP3)'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Queue List Section */}
      {queue.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl transition-all">
          
          {/* Header Stats & Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3 mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{settings.language === 'bn' ? 'ডাউনলোড কিউ' : 'Batch Download Queue'}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                  {readyCount}/{totalCount} {settings.language === 'bn' ? 'প্রস্তুত' : 'Ready'}
                </span>
              </h4>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {isProcessingBatch ? (
                <button
                  type="button"
                  onClick={handleStopProcessing}
                  className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-amber-500/20 transition-colors cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>{settings.language === 'bn' ? 'থামান' : 'Stop'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartProcessingQueue}
                  disabled={queue.every((q) => q.status === 'ready')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{settings.language === 'bn' ? 'প্রসেস করুন' : 'Process Queue'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDownloadAllReady}
                disabled={readyCount === 0 || isDownloadingBatch}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                {isDownloadingBatch ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{settings.language === 'bn' ? 'ডাউনলোড হচ্ছে...' : 'Downloading...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>{settings.language === 'bn' ? 'সব ডাউনলোড' : 'Download All Ready'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={clearQueue}
                title={settings.language === 'bn' ? 'তালিকা মুছুন' : 'Clear Queue'}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Item List */}
          <div className="space-y-3">
            {queue.map((item, index) => {
              const badge = getPlatformBadgeInfo(item.platform);

              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    
                    {/* Item Info */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="relative w-12 h-12 rounded-lg bg-slate-800 overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400">
                        {item.metadata?.thumbnail ? (
                          <img
                            src={item.metadata.thumbnail}
                            alt={item.metadata.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop';
                            }}
                          />
                        ) : (
                          <Film className="w-5 h-5 opacity-40" />
                        )}
                        <span className="absolute bottom-0 right-0 bg-black/80 text-[9px] font-mono font-bold text-white px-1">
                          #{index + 1}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`px-1.5 py-0.2 rounded border text-[10px] font-bold ${badge.bg}`}>
                            {badge.name}
                          </span>

                          {/* Status Pills */}
                          {item.status === 'pending' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
                              {settings.language === 'bn' ? 'অপেক্ষমাণ' : 'Pending'}
                            </span>
                          )}

                          {item.status === 'parsing' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1">
                              <Loader2 className="w-2.5 h-2.5 animate-spin" />
                              <span>{settings.language === 'bn' ? 'অ্যানালাইজ হচ্ছে...' : 'Parsing...'}</span>
                            </span>
                          )}

                          {item.status === 'ready' && item.downloadStatus !== 'completed' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-2.5 h-2.5" />
                              <span>{settings.language === 'bn' ? 'প্রস্তুত' : 'Ready'}</span>
                            </span>
                          )}

                          {item.downloadStatus === 'downloading' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1">
                              <Loader2 className="w-2.5 h-2.5 animate-spin" />
                              <span>{settings.language === 'bn' ? 'ডাউনলোড হচ্ছে' : 'Downloading'}</span>
                            </span>
                          )}

                          {item.downloadStatus === 'completed' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold flex items-center gap-1">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                              <span>{settings.language === 'bn' ? 'ডাউনলোড সম্পন্ন' : 'Downloaded'}</span>
                            </span>
                          )}

                          {item.status === 'error' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 font-bold flex items-center gap-1">
                              <AlertCircle className="w-2.5 h-2.5" />
                              <span>{settings.language === 'bn' ? 'ব্যর্থ' : 'Error'}</span>
                            </span>
                          )}
                        </div>

                        <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.metadata ? item.metadata.title : item.url}
                        </h5>

                        {item.error && (
                          <p className="text-[10px] text-red-500 mt-0.5">{item.error}</p>
                        )}
                      </div>
                    </div>

                    {/* Format selector and action button */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      
                      {item.status === 'ready' && item.metadata?.formats && (
                        <select
                          value={item.selectedFormat?.id || ''}
                          onChange={(e) => handleFormatChange(item.id, e.target.value)}
                          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 font-semibold px-2 py-1.5 rounded-lg focus:outline-none"
                        >
                          {item.metadata.formats.map((fmt) => (
                            <option key={fmt.id} value={fmt.id}>
                              {fmt.quality} ({fmt.format.toUpperCase()})
                            </option>
                          ))}
                        </select>
                      )}

                      {item.status === 'ready' && item.selectedFormat && (
                        <button
                          type="button"
                          onClick={() => downloadSingleItem(item)}
                          disabled={item.downloadStatus === 'downloading'}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-xs rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{settings.language === 'bn' ? 'ডাউনলোড' : 'Download'}</span>
                        </button>
                      )}

                      {item.status === 'error' && (
                        <button
                          type="button"
                          onClick={async () => {
                            setQueue((prev) =>
                              prev.map((q) => (q.id === item.id ? { ...q, status: 'parsing', error: undefined } : q))
                            );
                            const updated = await parseSingleItem(item);
                            setQueue((prev) => prev.map((q) => (q.id === item.id ? updated : q)));
                          }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                          title="Retry"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
};
