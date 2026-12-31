import React, { useMemo, useState } from 'react';
import { Calendar, Image as ImageIcon, Newspaper, Play, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NewsItem, GalleryItem } from '../types';
import { pick } from '../lib/i18n';
import { assetUrl } from '../lib/asset';
import { formatMatchDate } from '../lib/standings';

export const NewsPage: React.FC = () => {
  const { lang, t, state } = useApp();
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'NEWS' | 'REPORT' | 'ANNOUNCEMENT'>('ALL');
  const [activeArticle, setActiveArticle] = useState<NewsItem | null>(null);
  const [activeMedia, setActiveMedia] = useState<GalleryItem | null>(null);

  const filteredNews = useMemo(
    () =>
      typeFilter === 'ALL' ? state.news : state.news.filter((n) => n.type === typeFilter),
    [state.news, typeFilter],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="badge-neon mb-2">
            <Newspaper className="w-3 h-3" /> {state.news.length} {lang === 'ar' ? 'تقرير وخبر' : 'Stories'}
          </span>
          <h1 className="section-title">{t.sections.newsTitle}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.sections.newsSub}</p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-pitch-900 p-1 self-start">
          {(['ALL', 'NEWS', 'REPORT', 'ANNOUNCEMENT'] as const).map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => setTypeFilter(tp)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase transition ${
                typeFilter === tp ? 'bg-neon text-pitch-950' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tp === 'ALL' ? (lang === 'ar' ? 'الكل' : 'All') : tp}
            </button>
          ))}
        </div>
      </div>

      {/* News grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {filteredNews.map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => setActiveArticle(article)}
            className="group text-start glass-card rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 hover:border-neon/60 transition"
          >
            <div className="h-48 overflow-hidden relative bg-pitch-900">
              <img
                src={assetUrl(article.imageUrl) || './images/match-action-1.jpg'}
                alt={pick(lang, article.titleEn, article.titleAr)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-3 start-3 rounded-full bg-black/75 backdrop-blur px-3 py-1 text-[10px] font-bold uppercase text-neon">
                {article.type}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-neon" />
                  {formatMatchDate(article.publishedAt, lang)} • {pick(lang, article.authorEn, article.authorAr)}
                </div>
                <h3 className="font-bold text-base leading-snug text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-neon transition">
                  {pick(lang, article.titleEn, article.titleAr)}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                  {pick(lang, article.summaryEn, article.summaryAr)}
                </p>
              </div>
              <span className="mt-4 text-xs font-bold uppercase text-emerald-700 dark:text-neon">
                {t.common.readMore} →
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Photo & Video Gallery */}
      <div>
        <div className="flex items-center gap-2.5 mb-6">
          <ImageIcon className="w-6 h-6 text-emerald-600 dark:text-neon" />
          <h2 className="section-title text-2xl sm:text-3xl">
            {lang === 'ar' ? 'معرض الصور والفيديو' : 'Photo Gallery & Highlights'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {state.gallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveMedia(item)}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 h-60 bg-pitch-900 text-start"
            >
              <img
                src={assetUrl(item.thumbnailUrl || item.url)}
                alt={pick(lang, item.titleEn, item.titleAr)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              {item.kind === 'VIDEO' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-neon text-pitch-950 shadow-neon transition group-hover:scale-110">
                    <Play className="w-6 h-6 fill-current ms-0.5" />
                  </span>
                </div>
              )}
              <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neon">
                  {item.kind} • {item.category}
                </span>
                <p className="font-bold text-sm mt-0.5">{pick(lang, item.titleEn, item.titleAr)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setActiveArticle(null)} />
          <div className="relative z-10 w-full max-w-2xl glass-panel rounded-3xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="relative h-56 shrink-0 bg-pitch-950">
              <img
                src={assetUrl(activeArticle.imageUrl) || './images/match-action-1.jpg'}
                alt=""
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="absolute top-4 end-4 rounded-xl bg-black/60 p-2 text-white hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <span className="badge-neon mb-2">{activeArticle.type}</span>
              <h2 className="font-display text-3xl font-extrabold leading-tight">
                {pick(lang, activeArticle.titleEn, activeArticle.titleAr)}
              </h2>
              <p className="text-xs text-slate-500 mt-2 mb-5">
                {formatMatchDate(activeArticle.publishedAt, lang)} • {pick(lang, activeArticle.authorEn, activeArticle.authorAr)}
              </p>
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-200 whitespace-pre-line">
                {pick(lang, activeArticle.contentEn, activeArticle.contentAr)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {activeMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setActiveMedia(null)} />
          <div className="relative z-10 w-full max-w-4xl">
            <button
              type="button"
              onClick={() => setActiveMedia(null)}
              className="absolute -top-11 end-0 rounded-xl bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </button>
            {activeMedia.kind === 'VIDEO' ? (
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black border border-white/15">
                <iframe
                  src={activeMedia.url}
                  title={activeMedia.titleEn}
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                src={assetUrl(activeMedia.url)}
                alt={pick(lang, activeMedia.titleEn, activeMedia.titleAr)}
                className="w-full max-h-[80vh] object-contain rounded-2xl border border-white/15"
              />
            )}
            <p className="text-center text-white font-bold mt-3">
              {pick(lang, activeMedia.titleEn, activeMedia.titleAr)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
