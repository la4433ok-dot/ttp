import React, { useState } from 'react';
import { VideoMetadata, Language } from '../types';
import { getTranslation } from '../data/translations';
import { getPlatformBadgeInfo } from '../utils/urlParser';
import { Download, Film, Music, Play, Eye, EyeOff, ExternalLink, CheckCircle, Clock, User, Loader2, AlertCircle } from 'lucide-react';

interface VideoResultCardProps {
  metadata: VideoMetadata;
  language: Language;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const VideoResultCard: React.FC<VideoResultCardProps> = ({
  metadata,
  language,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<'video' | 'audio'>('video');
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const platformInfo = getPlatformBadgeInfo(metadata.platform);

  const videoFormats = metadata.formats.filter((f) => f.type === 'video');
  const audioFormats = metadata.formats.filter((f) => f.type === 'audio');

  const handleDownloadTrigger = async (
    e: React.MouseEvent,
    formatUrl: string,
    quality: string,
    formatId: string,
    formatExt: string
  ) => {
    e.preventDefault();
    if (downloadingId) return;

    if (metadata.platform !== 'tiktok') {
      onToast(
        language === 'bn'
          ? 'অন্যান্য সাইটের লিঙ্ক থেকে ভিডিও ডাউনলোড করা সম্ভব নয়। ভিডিও ডাউনলোড শুধুমাত্র টিকটক (TikTok) এর জন্য প্রযোজ্য।'
          : 'Non-TikTok links cannot be downloaded. Direct downloads are supported only for TikTok videos.',
        'error'
      );
      return;
    }

    setDownloadingId(formatId);
    onToast(`${getTranslation(language, 'downloadStarted')} (${quality})`, 'info');

    try {
      const response = await fetch(formatUrl, {
        headers: {
          'Accept': '*/*',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const cleanTitle = metadata.title.replace(/[^a-zA-Z0-9 Bengali\-_ ]/g, '').trim() || 'video';
      const cleanQuality = quality.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `${cleanTitle}_${cleanQuality}.${formatExt || 'mp4'}`;

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);
      onToast(`Download finished! Saved as ${filename}`, 'success');
    } catch (err) {
      console.error('Fetch blob failed, fallback to direct open:', err);
      // Fallback: trigger standard browser navigation
      const link = document.createElement('a');
      link.href = formatUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = `${metadata.title}.${formatExt}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl mb-10 transition-all">
      
      {/* Top Banner & Thumbnail Header */}
      <div className="relative bg-slate-950 text-white overflow-hidden">
        {showPreview && metadata.previewUrl ? (
          <div className="aspect-video w-full bg-black flex items-center justify-center">
            {metadata.previewUrl.includes('youtube.com/embed') ? (
              <iframe
                src={metadata.previewUrl}
                title={metadata.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={metadata.previewUrl}
                controls
                autoPlay
                className="w-full h-full max-h-[360px] object-contain"
              />
            )}
          </div>
        ) : (
          <div className="relative aspect-video w-full bg-slate-900 group">
            <img
              src={metadata.thumbnail}
              alt={metadata.title}
              className="w-full h-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

            {/* Duration Badge */}
            {metadata.duration && (
              <span className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md text-white text-xs font-mono font-bold px-2.5 py-1 rounded-md flex items-center gap-1 border border-white/10">
                <Clock className="w-3 h-3 text-blue-400" />
                {metadata.duration}
              </span>
            )}

            {/* Platform Badge */}
            <span className={`absolute top-3 left-3 text-xs font-semibold px-3 py-1 rounded-full border backdrop-blur-md shadow-sm ${platformInfo.bg}`}>
              {platformInfo.name}
            </span>

            {/* Toggle Preview button */}
            {metadata.previewUrl && (
              <button
                onClick={() => setShowPreview(true)}
                className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-blue-600/90 hover:bg-blue-600 text-white flex items-center justify-center shadow-lg transform transition-transform hover:scale-110 active:scale-95"
                title={getTranslation(language, 'preview')}
              >
                <Play className="w-6 h-6 fill-current ml-0.5" />
              </button>
            )}
          </div>
        )}

        {/* Toggle preview strip */}
        {metadata.previewUrl && (
          <div className="bg-slate-900/90 px-4 py-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              {getTranslation(language, 'successParsed')}
            </span>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold"
            >
              {showPreview ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>{getTranslation(language, 'hidePreview')}</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>{getTranslation(language, 'preview')}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Main Body Details */}
      <div className="p-5 md:p-6">
        <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mb-2 leading-snug line-clamp-2">
          {metadata.title}
        </h3>

        {metadata.author && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span>{getTranslation(language, 'author')}</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{metadata.author}</span>
          </p>
        )}

        {/* Non-TikTok Notice Banner */}
        {metadata.platform !== 'tiktok' && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">
                {language === 'bn' ? 'প্রিভিউ মোড সক্রিয় (Preview Only)' : 'Preview Mode Active'}
              </p>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {language === 'bn'
                  ? 'এটি টিকটক ব্যতীত অন্য সাইটের লিঙ্ক। আপনি প্লেয়ার প্রিভিউ ও তথ্য দেখতে পারবেন, কিন্তু ফাইল ডাউনলোড সুবিধাটি শুধুমাত্র টিকটক (TikTok) এর জন্য প্রযোজ্য।'
                  : 'You can preview and view stream details for this link. Direct file downloads are exclusively enabled for TikTok videos.'}
              </p>
            </div>
          </div>
        )}

        {/* Tab Switcher: Video vs Audio */}
        <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl mb-6 border border-gray-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('video')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'video'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>{getTranslation(language, 'videoFormats')}</span>
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
              {videoFormats.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('audio')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'audio'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>{getTranslation(language, 'audioFormats')}</span>
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
              {audioFormats.length}
            </span>
          </button>
        </div>

        {/* Formats List */}
        <div className="space-y-3">
          {(activeTab === 'video' ? videoFormats : audioFormats).map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/80 hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-xs uppercase">
                  {item.format}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {item.quality}
                    {item.hasAudio === false && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-normal">
                        No Audio
                      </span>
                    )}
                  </h4>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.size && <span>{getTranslation(language, 'fileSize')} {item.size}</span>}
                    {item.resolution && <span>Res: {item.resolution}</span>}
                    {item.bitrate && <span>Bitrate: {item.bitrate}</span>}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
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
                      <span>{language === 'bn' ? 'ডাউনলোড হচ্ছে...' : 'Saving...'}</span>
                    </>
                  ) : metadata.platform === 'tiktok' ? (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>{getTranslation(language, 'downloadFile')}</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>{language === 'bn' ? 'প্রিভিউ সাপোর্ট (টিকটক ডাউনলোড)' : 'Preview Only (TikTok Download)'}</span>
                    </>
                  )}
                </button>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-lg transition-colors"
                  title={getTranslation(language, 'directLink')}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
