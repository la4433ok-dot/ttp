import React, { useState, useEffect } from 'react';
import {
  Download, Moon, Sun, Settings, Globe, Search, Clipboard, X,
  Play, Eye, EyeOff, ExternalLink, CheckCircle, Clock, User,
  Film, Music, History, Trash2, ArrowUpRight, Sparkles, CheckCircle2,
  AlertCircle, Info, Loader2, Zap, ShieldCheck, Video, ArrowRightCircle, Copy,
  Layers, Link as LinkIcon
} from 'lucide-react';
import { BatchDownloader } from './components/BatchDownloader';
import { SupportedPlatforms } from './components/SupportedPlatforms';
import { AdBanner } from './components/AdBanner';

/* ==========================================================================
   1. TYPES & INTERFACES
   ========================================================================== */
export type PlatformType = 'youtube' | 'tiktok' | 'facebook' | 'instagram' | 'twitter' | 'vimeo' | 'reddit' | 'pinterest' | 'direct' | 'unknown';
export type Language = 'bn' | 'en';

export interface DownloadFormat {
  id: string;
  quality: string;
  resolution?: string;
  format: 'mp4' | 'mp3' | 'webm' | 'm4a' | 'unknown';
  size?: string;
  url: string;
  type: 'video' | 'audio';
  hasAudio?: boolean;
  bitrate?: string;
}

export interface VideoMetadata {
  url: string;
  platform: PlatformType;
  title: string;
  thumbnail: string;
  duration?: string;
  durationSeconds?: number;
  author?: string;
  formats: DownloadFormat[];
  previewUrl?: string;
}

export interface HistoryItem {
  id: string;
  url: string;
  title: string;
  thumbnail: string;
  platform: PlatformType;
  timestamp: number;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  language: Language;
  saveHistory: boolean;
  autoPaste: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

/* ==========================================================================
   2. TRANSLATIONS
   ========================================================================== */
const translations = {
  bn: {
    appTitle: 'অল ভিডিও ডাউনলোডার প্রো',
    heroTagline: 'ইউটিউব, ফেসবুক, ইনস্টাগ্রাম, টিকটক এবং আরও প্ল্যাটফর্মের ভিডিও ডাউনলোড করুন',
    heroSubtext: 'সহজেই এইচডিও (HD) ভিডিও ও এমপি৩ (MP3) অডিও অরিজিনাল কোয়ালিটিতে ডাউনলোড করুন',
    placeholder: 'ভিডিওর লিঙ্কটি এখানে পেস্ট (Paste) করুন...',
    paste: 'পেস্ট',
    clear: 'ক্লিয়ার',
    download: 'অ্যানালাইজ ও ডাউনলোড',
    processing: 'প্রসেসিং করা হচ্ছে...',
    videoFormats: 'ভিডিও ফরম্যাট (MP4)',
    audioFormats: 'অডিও ফরম্যাট (MP3)',
    preview: 'প্রিভিউ দেখুন',
    hidePreview: 'প্রিভিউ বন্ধ করুন',
    author: 'চ্যানেল / ক্রিয়েটর:',
    downloadFile: 'ডাউনলোড ফাইল',
    directLink: 'সরাসরি স্ট্রিম',
    fileSize: 'সাইজ:',
    recentDownloads: 'সাম্প্রতিক ডাউনলোড ইতিহাস',
    noHistory: 'এখনও কোনো ইতিহাস নেই',
    clearHistory: 'ইতিহাস মুছুন',
    settings: 'সেটিংস',
    darkMode: 'ডার্ক মোড (Dark Mode)',
    language: 'ভাষা (Language)',
    saveHistoryToggle: 'ডাউনলোড ইতিহাস সংরক্ষণ করুন',
    supportedPlatformsTitle: 'সমর্থিত প্ল্যাটফর্মসমূহ',
    supportedPlatformsSub: 'যেসব সোশ্যাল মিডিয়া থেকে ভিডিও সহজে ডাউনলোড করতে পারবেন',
    howToUseTitle: 'কীভাবে ভিডিও ডাউনলোড করবেন?',
    step1: '১. সোশ্যাল মিডিয়া অ্যাপ থেকে ভিডিও লিঙ্ক কপি করুন।',
    step2: '২. উপরের সার্চ বাক্সে লিঙ্কটি পেস্ট করুন।',
    step3: '৩. "অ্যানালাইজ" বোতামে চাপ দিন এবং পছন্দের ফরম্যাটে সরাসরি ডাউনলোড করুন।',
    invalidUrl: 'অনুগ্রহ করে একটি সঠিক ভিডিও URL লিখুন (যেমন: http:// বা https://)',
    successParsed: 'ভিডিও সফলভাবে পাওয়া গেছে!',
    failedParsed: 'ভিডিও লিংক প্রসেস করা সম্ভব হয়নি। অনুগ্রহ করে পাবলিক ভিডিওর সঠিক লিংক দিন।',
    copiedClipboard: 'লিঙ্ক পেস্ট করা হয়েছে!',
    clipboardDenied: 'ক্লিপবোর্ড অ্যাক্সেস পারমিশন পাওয়া যায়নি',
    historyCleared: 'ইতিহাস মুছে ফেলা হয়েছে',
    downloadStarted: 'ডাউনলোড প্রসেসিং শুরু হয়েছে...',
    autoPasteToggle: 'ক্লিক করলে অটো-পেস্ট (Auto Paste)',
    autoPasteDesc: 'সার্চ বক্সে চাপ দিলে ক্লিপবোর্ডের ভিডিও লিংক স্বয়ংক্রিয়ভাবে পেস্ট হবে',
    autoPasteActive: 'অটো-পেস্ট অন',
  },
  en: {
    appTitle: 'All Video Downloader Pro',
    heroTagline: 'Download Videos from YouTube, Facebook, Instagram, TikTok & More',
    heroSubtext: 'Instant high-speed video and MP3 audio downloads in top quality for free.',
    placeholder: 'Paste video URL here...',
    paste: 'Paste',
    clear: 'Clear',
    download: 'Analyze & Download',
    processing: 'Processing...',
    videoFormats: 'Video Formats (MP4)',
    audioFormats: 'Audio Formats (MP3)',
    preview: 'Preview Video',
    hidePreview: 'Hide Preview',
    author: 'Creator / Channel:',
    downloadFile: 'Download File',
    directLink: 'Direct Stream',
    fileSize: 'Size:',
    recentDownloads: 'Recent Download History',
    noHistory: 'No recent downloads yet',
    clearHistory: 'Clear History',
    settings: 'Settings',
    darkMode: 'Dark Mode',
    language: 'Language',
    saveHistoryToggle: 'Save Download History',
    supportedPlatformsTitle: 'Supported Platforms',
    supportedPlatformsSub: 'Easily download media from popular platforms below',
    howToUseTitle: 'How to Download Videos?',
    step1: '1. Copy the video link from your social media app.',
    step2: '2. Paste the link in the input box above.',
    step3: '3. Click "Analyze" and download your desired video/audio format.',
    invalidUrl: 'Please enter a valid video URL starting with http:// or https://',
    successParsed: 'Video successfully retrieved!',
    failedParsed: 'Could not fetch video details. Please ensure it is a valid public link.',
    copiedClipboard: 'Link pasted from clipboard!',
    clipboardDenied: 'Clipboard access permission denied.',
    historyCleared: 'Download history cleared',
    downloadStarted: 'Download starting...',
    autoPasteToggle: 'Auto-Paste Clipboard URL on Click',
    autoPasteDesc: 'Automatically paste copied video link when input field is clicked',
    autoPasteActive: 'Auto-Paste Active',
  }
};

function getTranslation(lang: Language, key: keyof typeof translations['en']): string {
  return translations[lang]?.[key] || translations['en'][key] || key;
}

/* ==========================================================================
   3. URL HELPERS & BADGES
   ========================================================================== */
function detectPlatform(url: string): PlatformType {
  if (!url) return 'unknown';
  const cleanUrl = url.toLowerCase().trim();

  if (cleanUrl.includes('youtube.com') || cleanUrl.includes('youtu.be')) return 'youtube';
  if (cleanUrl.includes('tiktok.com')) return 'tiktok';
  if (cleanUrl.includes('facebook.com') || cleanUrl.includes('fb.watch') || cleanUrl.includes('fb.com')) return 'facebook';
  if (cleanUrl.includes('instagram.com') || cleanUrl.includes('instagr.am')) return 'instagram';
  if (cleanUrl.includes('twitter.com') || cleanUrl.includes('x.com')) return 'twitter';
  if (cleanUrl.includes('vimeo.com')) return 'vimeo';
  if (cleanUrl.includes('reddit.com')) return 'reddit';
  if (cleanUrl.includes('pinterest.com')) return 'pinterest';
  if (/\.(mp4|webm|m3u8|mov|m4a|mp3)(\?.*)?$/i.test(cleanUrl)) return 'direct';

  return 'unknown';
}

function getPlatformBadgeInfo(platform: PlatformType) {
  switch (platform) {
    case 'youtube':
      return { name: 'YouTube', bg: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20' };
    case 'tiktok':
      return { name: 'TikTok', bg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20' };
    case 'facebook':
      return { name: 'Facebook', bg: 'bg-blue-600/10 text-blue-600 dark:text-blue-400 border-blue-600/20' };
    case 'instagram':
      return { name: 'Instagram', bg: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20' };
    case 'twitter':
      return { name: 'X / Twitter', bg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20' };
    case 'vimeo':
      return { name: 'Vimeo', bg: 'bg-sky-400/10 text-sky-500 border-sky-400/20' };
    case 'reddit':
      return { name: 'Reddit', bg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20' };
    case 'pinterest':
      return { name: 'Pinterest', bg: 'bg-red-700/10 text-red-700 dark:text-red-400 border-red-700/20' };
    case 'direct':
      return { name: 'Direct File', bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' };
    default:
      return { name: 'Web Link', bg: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20' };
  }
}

/* ==========================================================================
   4. MAIN APP COMPONENT
   ========================================================================== */
export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('downloader_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { autoPaste: true, ...parsed };
      } catch (e) { /* fallback */ }
    }
    return { theme: 'dark', language: 'bn', saveHistory: true, autoPaste: true };
  });

  const [url, setUrl] = useState<string>('');
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('downloader_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return [];
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeTab, setActiveTab] = useState<'video' | 'audio'>('video');
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [hoveredHistoryId, setHoveredHistoryId] = useState<string | null>(null);
  const [mode, setMode] = useState<'single' | 'batch'>('single');

  // Apply dark/light theme
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
    localStorage.setItem('downloader_settings', JSON.stringify(settings));
  }, [settings]);

  // Persist history
  useEffect(() => {
    localStorage.setItem('downloader_history', JSON.stringify(history));
  }, [history]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const handleInputClick = async () => {
    if (!settings.autoPaste) return;
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim().length > 0) {
        const trimmed = text.trim();
        if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
          if (trimmed !== url.trim()) {
            setUrl(trimmed);
            addToast(getTranslation(settings.language, 'copiedClipboard'), 'success');
          }
        }
      }
    } catch (err) {
      // Ignore clipboard permission or empty errors gracefully
    }
  };

  const handleSubmitUrl = async (overrideUrl?: string) => {
    const targetUrl = (overrideUrl || url).trim();

    if (!targetUrl || (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://'))) {
      addToast(getTranslation(settings.language, 'invalidUrl'), 'error');
      return;
    }

    setIsLoading(true);
    setMetadata(null);
    setShowPreview(false);

    try {
      const response = await fetch('/api/parse-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });

      if (!response.ok) {
        throw new Error('Failed to parse video link');
      }

      const data: VideoMetadata = await response.json();
      setMetadata(data);
      addToast(getTranslation(settings.language, 'successParsed'), 'success');

      if (settings.saveHistory) {
        const newItem: HistoryItem = {
          id: Date.now().toString(),
          url: targetUrl,
          title: data.title,
          thumbnail: data.thumbnail,
          platform: data.platform,
          timestamp: Date.now(),
        };

        setHistory((prev) => {
          const filtered = prev.filter((item) => item.url !== targetUrl);
          return [newItem, ...filtered].slice(0, 15);
        });
      }
    } catch (err) {
      addToast(getTranslation(settings.language, 'failedParsed'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadTrigger = async (
    e: React.MouseEvent,
    formatUrl: string,
    quality: string,
    formatId: string,
    formatExt: string
  ) => {
    e.preventDefault();
    if (downloadingId) return;

    if (metadata?.platform !== 'tiktok') {
      addToast(
        settings.language === 'bn'
          ? 'অন্যান্য প্ল্যাটফর্মের ভিডিও ডাউনলোড করা যাবে না। কেবল টিকটক (TikTok) ভিডিও ডাউনলোড করা যাবে!'
          : 'Downloads are restricted to TikTok videos. Non-TikTok platforms support preview only.',
        'error'
      );
      return;
    }

    setDownloadingId(formatId);
    addToast(`${getTranslation(settings.language, 'downloadStarted')} (${quality})`, 'info');

    try {
      // Direct fetch blob download to avoid cookie-check / iframe navigation crashes!
      const response = await fetch(formatUrl, { headers: { 'Accept': '*/*' } });
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const cleanTitle = metadata?.title.replace(/[^a-zA-Z0-9 Bengali\-_ ]/g, '').trim() || 'video';
      const cleanQuality = quality.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `${cleanTitle}_${cleanQuality}.${formatExt || 'mp4'}`;

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);
      addToast(`Downloaded: ${filename}`, 'success');
    } catch (err) {
      console.error('Blob download failed, using standard link:', err);
      const link = document.createElement('a');
      link.href = formatUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = `${metadata?.title || 'video'}.${formatExt}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingId(null);
    }
  };

  const currentPlatform = detectPlatform(url);
  const platformBadge = getPlatformBadgeInfo(currentPlatform);

  return (
    <div className={`min-h-screen ${settings.theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans transition-colors duration-300`}>
      <div className="max-w-4xl mx-auto px-4 py-6">
        
        {/* Header */}
        <header className="flex items-center justify-between py-4 mb-8 border-b border-slate-200 dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-cyan-600 rounded-lg flex items-center justify-center text-white shadow-sm">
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
            <button
              onClick={() => handleUpdateSettings({ language: settings.language === 'bn' ? 'en' : 'bn' })}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>{settings.language === 'bn' ? '🇧🇩 বাংলা' : '🇬🇧 English'}</span>
            </button>

            <button
              onClick={() => handleUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              className="p-2 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
              title={settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        {/* Top Header Ad Banner (728x90) */}
        <AdBanner type="728x90" className="mb-8" />

        {/* Hero */}
        <section className="text-center mb-10 px-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/80 text-cyan-800 dark:text-cyan-300 text-xs font-bold mb-4">
            <Zap className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 fill-current" />
            <span>{settings.language === 'bn' ? 'টিকটক ভিডিও ডাউনলোডার' : 'TikTok Downloader Pro'}</span>
            <span className="bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-extrabold uppercase">
              No Watermark
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3 leading-tight">
            {getTranslation(settings.language, 'heroTagline')}
          </h2>

          <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-6">
            {getTranslation(settings.language, 'heroSubtext')}
          </p>
        </section>

        {/* Mode Selector Tabs */}
        <div className="w-full max-w-3xl mx-auto mb-6 flex justify-center">
          <div className="bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-2xl flex items-center gap-1 border border-slate-300/50 dark:border-slate-700/50 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setMode('single')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                mode === 'single'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LinkIcon className="w-4 h-4" />
              <span>{settings.language === 'bn' ? 'একক লিঙ্ক (Single Link)' : 'Single Video'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('batch')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
                mode === 'batch'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>{settings.language === 'bn' ? 'ব্যাচ ডাউনলোড (Batch Download)' : 'Batch Download'}</span>
              <span className="bg-blue-600 text-white text-[9px] px-1.5 py-0.2 rounded-full font-extrabold uppercase ml-1 animate-pulse">
                NEW
              </span>
            </button>
          </div>
        </div>

        {/* Render Batch Mode or Single Mode */}
        {mode === 'batch' ? (
          <BatchDownloader
            settings={settings}
            addToast={addToast}
            detectPlatform={detectPlatform}
            getPlatformBadgeInfo={getPlatformBadgeInfo}
            getTranslation={getTranslation}
          />
        ) : (
          <>
            {/* Search Input Box */}
            <div className="w-full max-w-3xl mx-auto mb-10">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl shadow-slate-200/60 dark:shadow-none transition-all">
                <div className="flex flex-col md:flex-row items-center gap-3">
                  
                  <div className="relative flex-1 flex items-center w-full px-4 py-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 focus-within:border-blue-500 rounded-xl transition-all">
                    <Search className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onClick={handleInputClick}
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmitUrl()}
                      placeholder={getTranslation(settings.language, 'placeholder')}
                      className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none text-sm md:text-base py-2 font-medium"
                    />

                    {settings.autoPaste && !url && (
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold border border-blue-500/20 flex items-center gap-1 hidden md:inline-flex flex-shrink-0 ml-2"
                        title={getTranslation(settings.language, 'autoPasteDesc')}
                      >
                        <Clipboard className="w-3 h-3" />
                        {getTranslation(settings.language, 'autoPasteActive')}
                      </span>
                    )}

                    {currentPlatform !== 'unknown' && url.trim().length > 5 && (
                      <span className={`text-xs px-2.5 py-0.5 rounded-md border font-semibold ml-2 flex-shrink-0 hidden sm:inline-block ${platformBadge.bg}`}>
                        {platformBadge.name}
                      </span>
                    )}

                    <div className="flex items-center gap-1 ml-2">
                      {url && (
                        <button
                          type="button"
                          onClick={() => setUrl('')}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const text = await navigator.clipboard.readText();
                            if (text) {
                              setUrl(text);
                              addToast(getTranslation(settings.language, 'copiedClipboard'), 'success');
                            }
                          } catch (e) {
                            addToast(getTranslation(settings.language, 'clipboardDenied'), 'error');
                          }
                        }}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <Clipboard className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{getTranslation(settings.language, 'paste')}</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSubmitUrl()}
                    disabled={isLoading}
                    className="w-full md:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{getTranslation(settings.language, 'processing')}</span>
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

            {/* Result Card */}
            {metadata && (
              <div className="w-full max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl mb-10 transition-all">
                
                {/* Thumbnail / Player Banner */}
                <div className="relative bg-slate-950 text-white overflow-hidden">
                  {showPreview && metadata.previewUrl ? (
                    <div className="aspect-video w-full bg-black flex items-center justify-center">
                      {metadata.previewUrl.includes('youtube') ? (
                        <iframe
                          src={metadata.previewUrl}
                          title={metadata.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video src={metadata.previewUrl} controls autoPlay className="w-full h-full max-h-[380px] object-contain" />
                      )}
                    </div>
                  ) : (
                    <div className="relative aspect-video w-full bg-slate-900 group">
                      <img
                        src={metadata.thumbnail}
                        alt={metadata.title}
                        className="w-full h-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                      {metadata.duration && (
                        <span className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md text-white text-xs font-mono font-bold px-2.5 py-1 rounded-md flex items-center gap-1 border border-white/10">
                          <Clock className="w-3 h-3 text-blue-400" />
                          {metadata.duration}
                        </span>
                      )}

                      <span className={`absolute top-3 left-3 text-xs font-semibold px-3 py-1 rounded-full border backdrop-blur-md shadow-sm ${platformBadge.bg}`}>
                        {platformBadge.name}
                      </span>

                      {metadata.previewUrl && (
                        <button
                          onClick={() => setShowPreview(true)}
                          className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-blue-600/90 hover:bg-blue-600 text-white flex items-center justify-center shadow-lg transform transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                        >
                          <Play className="w-6 h-6 fill-current ml-0.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {metadata.previewUrl && (
                    <div className="bg-slate-900/90 px-4 py-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        {getTranslation(settings.language, 'successParsed')}
                      </span>
                      <button
                        onClick={() => setShowPreview(!showPreview)}
                        className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
                      >
                        {showPreview ? <><EyeOff className="w-3.5 h-3.5" /><span>{getTranslation(settings.language, 'hidePreview')}</span></> : <><Eye className="w-3.5 h-3.5" /><span>{getTranslation(settings.language, 'preview')}</span></>}
                      </button>
                    </div>
                  )}
                </div>

                {/* Content Details */}
                <div className="p-5 md:p-6">
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mb-2 leading-snug line-clamp-2">
                    {metadata.title}
                  </h3>

                  {metadata.author && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>{getTranslation(settings.language, 'author')}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{metadata.author}</span>
                    </p>
                  )}

                  {/* Non-TikTok Notice Banner */}
                  {metadata.platform !== 'tiktok' && (
                    <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-3 shadow-sm">
                      <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm">
                          {settings.language === 'bn' ? 'প্রিভিউ মোড সক্রিয় (Preview Only)' : 'Preview Mode Active'}
                        </p>
                        <p className="text-xs mt-1 leading-relaxed opacity-90">
                          {settings.language === 'bn'
                            ? 'এটি একটি অন্যান্য সাইটের লিঙ্ক। ভিডিও প্লেয়ার ও বিবরণ প্রিভিউ করা যাচ্ছে। ভিডিও ডাউনলোডের সুবিধাটি শুধুমাত্র টিকটক (TikTok) লিঙ্কসমূহের জন্য প্রযোজ্য।'
                            : 'You can preview and view stream details for this link. Direct file downloads are exclusively enabled for TikTok videos.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tabs */}
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6 border border-slate-200 dark:border-slate-700">
                    <button
                      onClick={() => setActiveTab('video')}
                      className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        activeTab === 'video'
                          ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Film className="w-4 h-4" />
                      <span>{getTranslation(settings.language, 'videoFormats')}</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('audio')}
                      className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        activeTab === 'audio'
                          ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Music className="w-4 h-4" />
                      <span>{getTranslation(settings.language, 'audioFormats')}</span>
                    </button>
                  </div>

                  {/* Download Items */}
                  <div className="space-y-3">
                    {metadata.formats
                      .filter((f) => f.type === activeTab)
                      .map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-cyan-500/50 transition-all gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center flex-shrink-0 font-bold text-xs uppercase">
                              {item.format}
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                {item.quality}
                              </h4>
                              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.size && <span>{getTranslation(settings.language, 'fileSize')} {item.size}</span>}
                                {item.bitrate && <span>Bitrate: {item.bitrate}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={(e) => handleDownloadTrigger(e, item.url, item.quality, item.id, item.format)}
                              disabled={downloadingId === item.id}
                              className={`flex-1 sm:flex-initial px-4 py-2 font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer ${
                                metadata.platform === 'tiktok'
                                  ? 'bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-400 text-white'
                                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-200'
                              }`}
                            >
                              {downloadingId === item.id ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>Downloading...</span>
                                </>
                              ) : metadata.platform === 'tiktok' ? (
                                <>
                                  <Download className="w-3.5 h-3.5" />
                                  <span>{getTranslation(settings.language, 'downloadFile')}</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                  <span>{settings.language === 'bn' ? 'প্রিভিউ সাপোর্ট (টিকটক ডাউনলোড)' : 'Preview Only (TikTok Download)'}</span>
                                </>
                              )}
                            </button>

                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg transition-colors"
                              title={getTranslation(settings.language, 'directLink')}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      ))}
                  </div>

                </div>
              </div>
            )}
          </>
        )}

        {/* Supported Platforms & System Features */}
        <div className="w-full max-w-3xl mx-auto my-12">
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
              {getTranslation(settings.language, 'supportedPlatformsTitle')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {getTranslation(settings.language, 'supportedPlatformsSub')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
              <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">Bug Fixes Applied</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">YouTube, Insta & TikTok links parsed.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
              <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                <ArrowRightCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">Fast Streaming</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">High bandwidth download proxy.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
              <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                <Copy className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">Secure Protocol</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Zero tracking & encrypted request.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent History */}
        {settings.saveHistory && history.length > 0 && (
          <div className="w-full max-w-3xl mx-auto my-10 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{getTranslation(settings.language, 'recentDownloads')}</span>
              </h3>

              <button
                onClick={() => { setHistory([]); addToast(getTranslation(settings.language, 'historyCleared'), 'info'); }}
                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{getTranslation(settings.language, 'clearHistory')}</span>
              </button>
            </div>

            <div className="space-y-2">
              {history.map((item) => {
                const badge = getPlatformBadgeInfo(item.platform);
                const isHovered = hoveredHistoryId === item.id;
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => setHoveredHistoryId(item.id)}
                    onMouseLeave={() => setHoveredHistoryId(null)}
                    className="relative group flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-all gap-3"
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
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop';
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
                            Click to analyze
                          </span>
                        </div>

                        {/* Arrow Indicator */}
                        <div className="absolute top-full left-6 -mt-1.5 w-3 h-3 bg-white dark:bg-slate-900 border-b border-r border-slate-200 dark:border-slate-700 rotate-45"></div>
                      </div>
                    )}

                    <div
                      onClick={() => { setUrl(item.url); handleSubmitUrl(item.url); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="relative w-12 h-12 rounded-lg bg-slate-800 overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-700">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop'; }}
                        />
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-xs md:text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-blue-600 transition-colors">
                          {item.title}
                        </h4>
                        <span className={`px-1.5 py-0.2 rounded border text-[10px] font-medium ${badge.bg}`}>
                          {badge.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => { setUrl(item.url); handleSubmitUrl(item.url); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setHistory((prev) => prev.filter((h) => h.id !== item.id))}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Middle Ad Banner (468x60) */}
        <AdBanner type="468x60" className="my-6" />

        {/* Footer Ad Banner (728x90) */}
        <AdBanner type="728x90" className="mt-10 mb-4" />

        {/* Footer */}
        <footer className="mt-16 py-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 gap-3">
          <div>© {new Date().getFullYear()} TikTok Downloader PRO</div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">TikTok No-Watermark Engine</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider text-[11px]">Servers Active</span>
            </div>
          </div>
        </footer>

      </div>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-3 p-3.5 rounded-xl border shadow-lg backdrop-blur-md text-xs md:text-sm font-semibold text-white bg-slate-900/95 ${
                t.type === 'success' ? 'border-emerald-500/50' : t.type === 'error' ? 'border-red-500/50' : 'border-blue-500/50'
              }`}
            >
              {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
              {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
              {t.type === 'info' && <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />}
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
