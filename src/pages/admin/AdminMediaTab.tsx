import React, { useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { NewsItem } from '../../types';
import { pick } from '../../lib/i18n';
import { fileToDataUrl } from '../../lib/api';

export const AdminMediaTab: React.FC = () => {
  const { lang, t, state, addItem, deleteItem, uploadImage, pushToast } = useApp();

  const [newsForm, setNewsForm] = useState({
    type: 'NEWS' as NewsItem['type'],
    titleEn: '',
    titleAr: '',
    summaryEn: '',
    summaryAr: '',
    contentEn: '',
    contentAr: '',
    imageUrl: './images/match-action-1.jpg',
    authorEn: 'Media Desk',
    authorAr: 'المركز الإعلامي',
  });

  const [galleryForm, setGalleryForm] = useState({
    kind: 'PHOTO' as 'PHOTO' | 'VIDEO',
    titleEn: '',
    titleAr: '',
    url: './images/gallery-celebration.jpg',
    category: 'MATCH',
  });

  const handleNewsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(await fileToDataUrl(file), 'news');
    setNewsForm((prev) => ({ ...prev, imageUrl: url }));
    pushToast(lang === 'ar' ? 'تم رفع الصورة' : 'Image uploaded');
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(await fileToDataUrl(file), 'gallery');
    setGalleryForm((prev) => ({ ...prev, url }));
    pushToast(lang === 'ar' ? 'تم رفع الصورة' : 'Photo uploaded');
  };

  const addNews = async (e: React.FormEvent) => {
    e.preventDefault();
    await addItem('news', {
      ...newsForm,
      titleAr: newsForm.titleAr || newsForm.titleEn,
      summaryAr: newsForm.summaryAr || newsForm.summaryEn,
      contentEn: newsForm.contentEn || newsForm.summaryEn,
      contentAr: newsForm.contentAr || newsForm.summaryAr || newsForm.summaryEn,
      publishedAt: new Date().toISOString(),
    });
    setNewsForm({ ...newsForm, titleEn: '', titleAr: '', summaryEn: '', summaryAr: '', contentEn: '', contentAr: '' });
    pushToast(lang === 'ar' ? 'تم نشر الخبر بنجاح' : 'Article published');
  };

  const addGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    await addItem('gallery', {
      ...galleryForm,
      titleAr: galleryForm.titleAr || galleryForm.titleEn,
      thumbnailUrl: galleryForm.kind === 'PHOTO' ? galleryForm.url : './images/gallery-crowd.jpg',
    });
    setGalleryForm({ ...galleryForm, titleEn: '', titleAr: '' });
    pushToast(lang === 'ar' ? 'تمت إضافة العنصر للمعرض' : 'Added to gallery');
  };

  return (
    <div className="space-y-8">
      {/* Publish News */}
      <form onSubmit={addNews} className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="font-display text-xl font-extrabold uppercase">
          {lang === 'ar' ? 'نشر خبر أو تقرير جديد' : 'Publish News / Match Report'}
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select className="input-field" value={newsForm.type} onChange={(e) => setNewsForm({ ...newsForm, type: e.target.value as NewsItem['type'] })}>
            <option value="NEWS">NEWS</option>
            <option value="REPORT">REPORT</option>
            <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
          </select>
          <input required className="input-field" placeholder="Title (EN)" value={newsForm.titleEn} onChange={(e) => setNewsForm({ ...newsForm, titleEn: e.target.value })} />
          <input className="input-field" placeholder="العنوان (عربي)" value={newsForm.titleAr} onChange={(e) => setNewsForm({ ...newsForm, titleAr: e.target.value })} />
          <input required className="input-field sm:col-span-2" placeholder="Summary (EN)" value={newsForm.summaryEn} onChange={(e) => setNewsForm({ ...newsForm, summaryEn: e.target.value })} />
          <label className="btn-secondary cursor-pointer">
            <Upload className="w-4 h-4" /> {t.admin.uploadPhoto}
            <input type="file" accept="image/*" className="hidden" onChange={handleNewsUpload} />
          </label>
          <textarea rows={2} className="input-field sm:col-span-3" placeholder="Full article content (EN/AR)..." value={newsForm.contentEn} onChange={(e) => setNewsForm({ ...newsForm, contentEn: e.target.value })} />
        </div>
        <button type="submit" className="btn-primary"><Save className="w-4 h-4" /> Publish</button>
      </form>

      <div className="grid md:grid-cols-2 gap-3">
        {state.news.map((n) => (
          <div key={n.id} className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase text-neon">{n.type}</span>
              <p className="font-bold text-sm truncate">{pick(lang, n.titleEn, n.titleAr)}</p>
            </div>
            <button type="button" onClick={() => deleteItem('news', n.id)} className="btn-danger py-1.5 px-2.5 text-xs shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>

      {/* Add Photo / Video */}
      <form onSubmit={addGallery} className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="font-display text-xl font-extrabold uppercase">
          {lang === 'ar' ? 'إضافة صورة أو فيديو للمعرض' : 'Add Photo / Video Highlight'}
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select className="input-field" value={galleryForm.kind} onChange={(e) => setGalleryForm({ ...galleryForm, kind: e.target.value as 'PHOTO' | 'VIDEO' })}>
            <option value="PHOTO">PHOTO</option>
            <option value="VIDEO">VIDEO</option>
          </select>
          <input required className="input-field" placeholder="Caption (EN)" value={galleryForm.titleEn} onChange={(e) => setGalleryForm({ ...galleryForm, titleEn: e.target.value })} />
          <input className="input-field" placeholder="URL or upload →" value={galleryForm.url} onChange={(e) => setGalleryForm({ ...galleryForm, url: e.target.value })} />
          <label className="btn-secondary cursor-pointer">
            <Upload className="w-4 h-4" /> Upload
            <input type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
          </label>
        </div>
        <button type="submit" className="btn-primary"><Plus className="w-4 h-4" /> Add to Gallery</button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {state.gallery.map((g) => (
          <div key={g.id} className="glass-card rounded-2xl p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img src={g.thumbnailUrl || g.url} alt="" className="h-10 w-14 rounded-lg object-cover shrink-0" />
              <p className="text-xs font-bold truncate">{pick(lang, g.titleEn, g.titleAr)}</p>
            </div>
            <button type="button" onClick={() => deleteItem('gallery', g.id)} className="btn-danger py-1 px-2 text-xs"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};
