import React from 'react';
import { Language } from '../types';
import { getTranslation } from '../data/translations';
import { Youtube, Video, Play, Music, Globe, CheckCircle2, Copy, ArrowRightCircle, Eye } from 'lucide-react';

interface SupportedPlatformsProps {
  language: Language;
}

export const SupportedPlatforms: React.FC<SupportedPlatformsProps> = ({ language }) => {
  const platforms = [
    {
      name: language === 'bn' ? 'টিকটক ভিডিও (ডাউনলোড)' : 'TikTok (Direct Download)',
      desc: language === 'bn' ? 'ওয়াটারমার্ক ছাড়া ফুল এইচডি MP4/MP3' : 'No Watermark Full HD MP4 & MP3',
      icon: Video,
      color: 'text-cyan-500 bg-cyan-500/10',
      badge: language === 'bn' ? 'ডাউনলোড সক্ষম' : 'Download Active',
      badgeBg: 'bg-emerald-500'
    },
    {
      name: language === 'bn' ? 'ইউটিউব ও শর্টস' : 'YouTube & Shorts',
      desc: language === 'bn' ? 'এইচডি প্লেয়ার ও তথ্য প্রিভিউ' : 'HD Player & Info Preview',
      icon: Youtube,
      color: 'text-red-500 bg-red-500/10',
      badge: language === 'bn' ? 'প্রিভিউ শুধুমাত্র' : 'Preview Only',
      badgeBg: 'bg-amber-500'
    },
    {
      name: language === 'bn' ? 'ফেসবুক ও রিলস' : 'Facebook & Reels',
      desc: language === 'bn' ? 'ভিডিও স্ট্রিম প্রিভিউ' : 'Video Stream Preview',
      icon: Play,
      color: 'text-blue-600 bg-blue-600/10',
      badge: language === 'bn' ? 'প্রিভিউ শুধুমাত্র' : 'Preview Only',
      badgeBg: 'bg-amber-500'
    },
    {
      name: language === 'bn' ? 'ইনস্টাগ্রাম রিলস' : 'Instagram Reels',
      desc: language === 'bn' ? 'রিলস ও প্লেয়ার প্রিভিউ' : 'Reels Player Preview',
      icon: Video,
      color: 'text-pink-500 bg-pink-500/10',
      badge: language === 'bn' ? 'প্রিভিউ শুধুমাত্র' : 'Preview Only',
      badgeBg: 'bg-amber-500'
    },
    {
      name: language === 'bn' ? 'X / টুইটার' : 'X / Twitter',
      desc: language === 'bn' ? 'মিডিয়া ক্লিপ প্রিভিউ' : 'Media Clip Preview',
      icon: Globe,
      color: 'text-sky-500 bg-sky-500/10',
      badge: language === 'bn' ? 'প্রিভিউ শুধুমাত্র' : 'Preview Only',
      badgeBg: 'bg-amber-500'
    },
    {
      name: language === 'bn' ? 'MP3 অডিও এক্সট্র্যাক্টর' : 'TikTok MP3 Sound',
      desc: language === 'bn' ? 'টিকটক ব্যাকগ্রাউন্ড সাউন্ড' : 'TikTok Audio & Music Tracks',
      icon: Music,
      color: 'text-purple-500 bg-purple-500/10',
      badge: language === 'bn' ? 'ডাউনলোড সক্ষম' : 'Download Active',
      badgeBg: 'bg-emerald-500'
    },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto my-12">
      {/* Platform Cards Grid */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
          {getTranslation(language, 'supportedPlatformsTitle')}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {getTranslation(language, 'supportedPlatformsSub')}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
        {platforms.map((p, idx) => {
          const IconComp = p.icon;
          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3 transition-all hover:border-cyan-500/40 relative overflow-hidden"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${p.color}`}>
                <IconComp className="w-5 h-5" />
              </div>
              <div className="min-w-0 pr-6">
                <div className="flex items-center gap-1">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{p.name}</h4>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{p.desc}</p>
              </div>

              {p.badge && (
                <span className={`absolute top-1.5 right-1.5 text-white text-[8px] font-extrabold px-1.5 py-0.2 rounded-full shadow-sm ${p.badgeBg}`}>
                  {p.badge}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Features & Guarantees */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              {language === 'bn' ? 'টিকটক নো-ওয়াটারমার্ক' : 'TikTok No Watermark'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? 'এইচডি MP4 ফাইল কোনো লোগো ছাড়াই।' : 'Clean MP4 without watermark.'}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              {language === 'bn' ? 'অন্যান্য সাইট প্রিভিউ' : 'Other Platforms Preview'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? 'অন্যান্য প্ল্যাটফর্মের ভিডিও প্লেয়ার প্রিভিউ।' : 'Instant video preview player.'}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
            <Copy className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              {language === 'bn' ? 'অটো পেস্ট ও ইতিহাস' : 'Auto Paste & History'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'bn' ? 'দ্রুত ক্লিপবোর্ড পেস্ট ও সাম্প্রতিক তালিকা।' : 'One-click paste and quick history.'}
            </p>
          </div>
        </div>
      </div>

      {/* Simple How-To Guide */}
      <div className="bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-indigo-500/5 dark:from-slate-900 dark:to-slate-900/60 border border-cyan-200 dark:border-slate-800 rounded-2xl p-5 md:p-6">
        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <span>{getTranslation(language, 'howToUseTitle')}</span>
        </h4>

        <div className="space-y-3 text-xs md:text-sm text-slate-700 dark:text-slate-300">
          <div className="flex items-start gap-3">
            <Copy className="w-4 h-4 text-cyan-500 mt-0.5 flex-shrink-0" />
            <p>{getTranslation(language, 'step1')}</p>
          </div>
          <div className="flex items-start gap-3">
            <ArrowRightCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <p>{getTranslation(language, 'step2')}</p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <p>{getTranslation(language, 'step3')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
