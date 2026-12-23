import React, { useMemo, useState } from 'react';
import {
  Camera,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SCHOOL_CLASSES } from '../data/schoolData';
import { GalleryCategory, GalleryMediaItem } from '../types/school';
import { getISTSnapshot } from '../utils/istTime';

const CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Annual Function',
  'Sports Day',
  'Celebration',
  'Classroom Activity',
  'General',
];

export function GalleryView() {
  const {
    galleryMedia,
    userProfile,
    getIdToken,
    showToast,
    addGalleryMedia,
    updateGalleryPermissions,
    deleteGalleryMedia,
  } = useSchool();

  const role = userProfile?.role ?? 'parent';
  const canUpload = role === 'admin' || role === 'principal' || role === 'teacher';

  const [categoryFilter, setCategoryFilter] = useState<'All' | GalleryCategory>('All');
  const [classFilter, setClassFilter] = useState<string>('All');
  const [eventFilter, setEventFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'upload' | 'ai_image' | 'ai_video'>('upload');

  const [title, setTitle] = useState('');
  const [eventName, setEventName] = useState('Vidya Utsav 2026');
  const [eventCategory, setEventCategory] = useState<GalleryCategory>('Annual Function');
  const [className, setClassName] = useState('All Classes');
  const [eventDate, setEventDate] = useState(() => getISTSnapshot().isoDate);
  const [caption, setCaption] = useState('');
  const [aiDescription, setAiDescription] = useState('');
  const [allowParentView, setAllowParentView] = useState(true);
  const [allowStudentView, setAllowStudentView] = useState(true);
  const [allowParentDownload, setAllowParentDownload] = useState(true);
  const [allowStudentDownload, setAllowStudentDownload] = useState(true);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewBase64, setPreviewBase64] = useState<string>('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [videoAspect, setVideoAspect] = useState<'16:9' | '9:16'>('16:9');
  const [busyStep, setBusyStep] = useState<string>('');
  const [modalError, setModalError] = useState<string>('');
  const [requiresPaidKeyHint, setRequiresPaidKeyHint] = useState(false);

  const uniqueEvents = useMemo(() => {
    return ['All', ...Array.from(new Set(galleryMedia.map((m) => m.eventName)))];
  }, [galleryMedia]);

  const filteredMedia = useMemo(() => {
    return galleryMedia
      .filter((m) => (categoryFilter === 'All' ? true : m.eventCategory === categoryFilter))
      .filter((m) => (classFilter === 'All' ? true : m.className === classFilter))
      .filter((m) => (eventFilter === 'All' ? true : m.eventName === eventFilter))
      .filter((m) => (!dateFilter ? true : m.eventDate === dateFilter))
      .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  }, [galleryMedia, categoryFilter, classFilter, eventFilter, dateFilter]);

  const canDownloadItem = (item: GalleryMediaItem): boolean => {
    if (role === 'admin' || role === 'principal' || role === 'teacher') return true;
    if (role === 'parent') return item.allowParentDownload;
    if (role === 'student') return item.allowStudentDownload;
    return false;
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    setModalError('');
    if (!file) {
      setPreviewBase64('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateAiCaption = async () => {
    setModalError('');
    setBusyStep('Generating AI caption & description...');
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/gallery/caption', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          eventName,
          eventCategory,
          className,
          eventDate,
          mediaType: modalMode === 'ai_video' || selectedFile?.type.startsWith('video/') ? 'video' : 'image',
          imageBase64: selectedFile?.type.startsWith('image/') ? previewBase64 : undefined,
          imageMimeType: selectedFile?.type.startsWith('image/') ? selectedFile.type : undefined,
        }),
      });
      const data = (await resp.json()) as {
        caption?: string;
        aiDescription?: string;
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to generate AI caption.');
      }
      setCaption(data.caption || '');
      setAiDescription(data.aiDescription || '');
      showToast('success', 'AI caption and event summary generated.');
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Caption generation failed.');
    } finally {
      setBusyStep('');
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setRequiresPaidKeyHint(false);

    if (!title.trim() || !eventName.trim()) {
      setModalError('Please enter a title and event name.');
      return;
    }

    try {
      const token = await getIdToken();
      let mediaUrl = '';
      let mediaType: 'image' | 'video' = 'image';
      let isAiGenerated = false;

      if (modalMode === 'upload') {
        if (!selectedFile || !previewBase64) {
          setModalError('Please choose a photo or video file to upload.');
          return;
        }
        mediaType = selectedFile.type.startsWith('video/') ? 'video' : 'image';
        setBusyStep('Uploading media file...');
        const uploadResp = await fetch('/api/media/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            mimeType: selectedFile.type,
            base64Data: previewBase64,
          }),
        });
        const uploadData = (await uploadResp.json()) as { mediaUrl?: string; error?: string };
        if (!uploadResp.ok || !uploadData.mediaUrl) {
          throw new Error(uploadData.error || 'Upload failed.');
        }
        mediaUrl = uploadData.mediaUrl;
      } else if (modalMode === 'ai_image') {
        if (!aiPrompt.trim()) {
          setModalError('Please describe the school event image you want AI to create.');
          return;
        }
        isAiGenerated = true;
        mediaType = 'image';
        setBusyStep('Generating AI event photo...');
        const genResp = await fetch('/api/gallery/generate-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ prompt: aiPrompt, eventName, eventCategory, className }),
        });
        const genData = (await genResp.json()) as {
          mediaUrl?: string;
          error?: string;
          requiresPaidKey?: boolean;
        };
        if (!genResp.ok || !genData.mediaUrl) {
          if (genData.requiresPaidKey) setRequiresPaidKeyHint(true);
          throw new Error(genData.error || 'AI image generation failed.');
        }
        mediaUrl = genData.mediaUrl;
      } else {
        if (!aiPrompt.trim()) {
          setModalError('Please describe the school highlight video you want AI to generate.');
          return;
        }
        isAiGenerated = true;
        mediaType = 'video';
        setBusyStep('Generating AI school event video (this may take 1–2 minutes)...');
        const vidResp = await fetch('/api/gallery/generate-video', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            prompt: aiPrompt,
            eventName,
            eventCategory,
            className,
            aspectRatio: videoAspect,
          }),
        });
        const vidData = (await vidResp.json()) as {
          mediaUrl?: string;
          error?: string;
          requiresPaidKey?: boolean;
        };
        if (!vidResp.ok || !vidData.mediaUrl) {
          if (vidData.requiresPaidKey) setRequiresPaidKeyHint(true);
          throw new Error(vidData.error || 'AI video generation failed.');
        }
        mediaUrl = vidData.mediaUrl;
      }

      // Auto-fill caption via Gemini if left blank
      let finalCaption = caption.trim();
      let finalDesc = aiDescription.trim();
      if (!finalCaption || !finalDesc) {
        setBusyStep('Adding AI caption & description...');
        try {
          const capResp = await fetch('/api/gallery/caption', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              title,
              eventName,
              eventCategory,
              className,
              eventDate,
              mediaType,
            }),
          });
          if (capResp.ok) {
            const capData = (await capResp.json()) as { caption?: string; aiDescription?: string };
            finalCaption = finalCaption || capData.caption || title;
            finalDesc = finalDesc || capData.aiDescription || `${eventName} — ${className}`;
          }
        } catch {
          finalCaption = finalCaption || title;
          finalDesc = finalDesc || `${eventName} (${eventCategory}) for ${className}.`;
        }
      }

      setBusyStep('Saving to Firestore gallery...');
      await addGalleryMedia({
        title,
        eventName,
        eventCategory,
        className,
        eventDate,
        mediaType,
        mediaUrl,
        caption: finalCaption || title,
        aiDescription: finalDesc || title,
        isAiGenerated,
        allowParentView,
        allowStudentView,
        allowParentDownload,
        allowStudentDownload,
      });

      setTitle('');
      setAiPrompt('');
      setCaption('');
      setAiDescription('');
      setSelectedFile(null);
      setPreviewBase64('');
      setIsModalOpen(false);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setBusyStep('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="vp-card p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#EC4899] to-pink-600 text-white grid place-items-center shrink-0 shadow-md shadow-pink-500/25">
            <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              AI Photo & Video Gallery
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Annual functions, sports days, celebrations & AI-generated event highlight reels
            </p>
          </div>
        </div>

        {canUpload && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                setModalMode('upload');
                setIsModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#EC4899] to-pink-600 hover:brightness-110 text-white text-xs sm:text-sm font-semibold shadow-sm whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Media</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setModalMode('ai_video');
                setIsModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white text-xs sm:text-sm font-semibold shadow-sm whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Event Studio</span>
            </button>
          </div>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="vp-card p-4 space-y-3">
        <div className="flex items-center gap-1.5 vp-scroll-x pb-0.5 max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                categoryFilter === cat
                  ? 'bg-gradient-to-r from-[#EC4899] to-pink-600 text-white shadow-xs'
                  : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            {uniqueEvents.map((ev) => (
              <option key={ev} value={ev}>
                {ev === 'All' ? 'All Events' : ev}
              </option>
            ))}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="All">All Classes</option>
            <option value="All Classes">Whole School</option>
            {SCHOOL_CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="flex-1 px-3 py-2 text-xs font-mono-num rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Media Grid */}
      {filteredMedia.length === 0 ? (
        <div className="vp-card p-12 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            No authorized media found for these filters.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try switching category/class filters or ask staff to share event media.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMedia.map((item) => {
            const downloadable = canDownloadItem(item);
            return (
              <article
                key={item.id}
                className="vp-card overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-video bg-slate-900 relative overflow-hidden">
                    {item.mediaType === 'video' ? (
                      <video
                        src={item.mediaUrl}
                        controls
                        preload="metadata"
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={item.mediaUrl}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-semibold backdrop-blur-xs">
                        {item.eventCategory}
                      </span>
                      {item.isAiGenerated && (
                        <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-indigo-600 to-pink-500 text-white text-[10px] font-bold">
                          AI GENERATED
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                      <span>{item.eventName}</span>
                      <span>{item.eventDate}</span>
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h2>
                    <p className="text-xs font-medium text-pink-700 dark:text-pink-300">
                      {item.caption}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.aiDescription}
                    </p>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      Class: <strong>{item.className}</strong> · By {item.uploadedBy}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/30">
                  {downloadable ? (
                    <a
                      href={item.mediaUrl}
                      download
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#EC4899] to-pink-600 text-white text-xs font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Lock className="w-3 h-3" />
                      <span>View only</span>
                    </span>
                  )}

                  {canUpload && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateGalleryPermissions(item.id, {
                            allowParentView: item.allowParentView,
                            allowStudentView: item.allowStudentView,
                            allowParentDownload: !item.allowParentDownload,
                            allowStudentDownload: !item.allowStudentDownload,
                          })
                        }
                        className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                        title="Toggle parent & student download permissions"
                      >
                        {item.allowParentDownload ? 'Downloads On' : 'Downloads Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGalleryMedia(item.id)}
                        aria-label="Delete media"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Upload / AI Studio Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busyStep) setIsModalOpen(false);
          }}
        >
          <form
            onSubmit={handlePublish}
            className="vp-modal max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[92dvh] vp-scroll"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Add to School Event Gallery
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setModalMode('upload')}
                className={`py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                  modalMode === 'upload'
                    ? 'bg-gradient-to-r from-[#EC4899] to-pink-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span>Upload</span>
              </button>
              <button
                type="button"
                onClick={() => setModalMode('ai_image')}
                className={`py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                  modalMode === 'ai_image'
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                <span>AI Photo</span>
              </button>
              <button
                type="button"
                onClick={() => setModalMode('ai_video')}
                className={`py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                  modalMode === 'ai_video'
                    ? 'bg-gradient-to-r from-indigo-600 to-pink-500 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Film className="w-3.5 h-3.5 shrink-0" />
                <span>AI Video</span>
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 space-y-1">
                <div>{modalError}</div>
                {requiresPaidKeyHint && (
                  <div className="font-semibold">
                    Tip: Image & Video generation models require a billing-enabled Gemini API key configured in AI Studio Secrets.
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Science Exhibition Solar Car Demo"
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Event Name
                </label>
                <input
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Event Category
                </label>
                <select
                  value={eventCategory}
                  onChange={(e) => setEventCategory(e.target.value as GalleryCategory)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Class
                </label>
                <select
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                >
                  <option value="All Classes">All Classes</option>
                  {SCHOOL_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Event Date
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-xl vp-input"
                />
              </div>
            </div>

            {modalMode === 'upload' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Photo or Video File (max 20 MB)
                </label>
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm,video/quicktime"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-pink-50 dark:file:bg-pink-950/60 file:text-pink-700 dark:file:text-pink-300 file:font-semibold"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {modalMode === 'ai_video'
                      ? 'Describe the 6-second school event video scene'
                      : 'Describe the school event photo / poster'}
                  </label>
                  <textarea
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. Joyful students celebrating Annual Sports Day medal ceremony on a sunny green school ground with colorful house flags"
                    className="w-full px-3 py-2 text-sm rounded-xl vp-input"
                  />
                </div>
                {modalMode === 'ai_video' && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">Aspect Ratio:</span>
                    {(['16:9', '9:16'] as const).map((ar) => (
                      <button
                        key={ar}
                        type="button"
                        onClick={() => setVideoAspect(ar)}
                        className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                          videoAspect === ar
                            ? 'bg-indigo-600 text-white border-transparent'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* AI Caption Builder */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Caption & AI Event Description
                </span>
                <button
                  type="button"
                  disabled={Boolean(busyStep)}
                  onClick={handleGenerateAiCaption}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[11px] font-semibold cursor-pointer"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>AI Generate Caption</span>
                </button>
              </div>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Short caption (or auto-filled by AI on publish)"
                className="w-full px-3 py-1.5 text-xs rounded-lg vp-input"
              />
              <textarea
                rows={2}
                value={aiDescription}
                onChange={(e) => setAiDescription(e.target.value)}
                placeholder="Event highlight summary (or auto-filled by AI)"
                className="w-full px-3 py-1.5 text-xs rounded-lg vp-input"
              />
            </div>

            {/* Visibility & Download Permissions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowParentView}
                  onChange={(e) => setAllowParentView(e.target.checked)}
                />
                <span>Parents can view</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowStudentView}
                  onChange={(e) => setAllowStudentView(e.target.checked)}
                />
                <span>Students can view</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowParentDownload}
                  onChange={(e) => setAllowParentDownload(e.target.checked)}
                />
                <span>Parents can download</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowStudentDownload}
                  onChange={(e) => setAllowStudentDownload(e.target.checked)}
                />
                <span>Students can download</span>
              </label>
            </div>

            {busyStep && (
              <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-xs text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{busyStep}</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={Boolean(busyStep)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#EC4899] to-pink-600 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Publish to Gallery</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
