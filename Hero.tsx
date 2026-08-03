import React from 'react';
import { Language } from '../types';
import { getTranslation } from '../data/translations';
import { Youtube, Video, Play, Music, Zap, ShieldCheck, Eye } from 'lucide-react';

interface HeroProps {
  language: Language;
}

export const Hero: React.FC<HeroProps> = ({ language }) => {
  return (
    <section className="text-center mb-10 px-2">
      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/80 text-cyan-800 dark:text-cyan-300 text-xs font-bold mb-4">
        <Zap className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 fill-current" />
        <span>{language === 'bn' ? 'টিকটক ভিডিও ডাউনলোডার' : 'TikTok Downloader Pro'}</span>
        <span className="bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-extrabold uppercase">
          No Watermark
        </span>
      </div>

      <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3 leading-tight">
        {getTranslation(language, 'heroTagline')}
      </h2>

      <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-6">
        {getTranslation(language, 'heroSubtext')}
      </p>

      {/* Social Platform pill badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl mx-auto">
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 text-xs font-bold">
          <Video className="w-3.5 h-3.5" />
          TikTok ({language === 'bn' ? 'ডাউনলোড সক্ষম' : 'Download Ready'})
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <Youtube className="w-3.5 h-3.5 text-red-500" /> YouTube
          <span className="text-[10px] opacity-75 font-normal">({language === 'bn' ? 'প্রিভিউ' : 'Preview'})</span>
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <Play className="w-3.5 h-3.5 text-blue-600" /> Facebook
          <span className="text-[10px] opacity-75 font-normal">({language === 'bn' ? 'প্রিভিউ' : 'Preview'})</span>
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <Video className="w-3.5 h-3.5 text-pink-500" /> Instagram
          <span className="text-[10px] opacity-75 font-normal">({language === 'bn' ? 'প্রিভিউ' : 'Preview'})</span>
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 100% Free
        </span>
      </div>
    </section>
  );
};
