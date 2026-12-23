import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Camera,
  Eye,
  EyeOff,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { resolveSiteMediaUrl } from '../data/publicSiteDefaults';
import {
  AdmissionEnquiry,
  EnquiryStatus,
  FacilityAccent,
  FacilityIconKey,
  HomeSlide,
  PublicGalleryCategory,
  PublicGalleryPhoto,
  SchoolFacility,
  SiteSettings,
} from '../types/publicSite';
import {
  ensureCollectionInitialized,
  fetchAdmissionEnquiries,
  fetchPublicSiteData,
  removeAdmissionEnquiry,
  removeHomeSlide,
  removePublicGalleryPhoto,
  removeSchoolFacility,
  saveHomeSlide,
  savePublicGalleryPhoto,
  saveSchoolFacility,
  saveSiteSettings,
  updateAdmissionEnquiryStatus,
  uploadSiteImageFile,
} from '../utils/publicSiteApi';
import { EmptyState, StatusBadge } from './BrandAssets';
import {
  FACILITY_ACCENT_STYLES,
  FACILITY_ICON_MAP,
  FacilityVisualFallback,
} from './FacilityIllustrations';

type ManagerTab = 'slides' | 'facilities' | 'gallery' | 'enquiries';

const ICON_OPTIONS: Array<{ id: FacilityIconKey; label: string }> = [
  { id: 'monitor', label: 'Smart Board' },
  { id: 'laptop', label: 'Computer' },
  { id: 'flask', label: 'Science Lab' },
  { id: 'book', label: 'Library' },
  { id: 'trophy', label: 'Sports' },
  { id: 'bus', label: 'School Bus' },
  { id: 'shield', label: 'Security' },
  { id: 'droplets', label: 'Drinking Water' },
  { id: 'music', label: 'Music & Art' },
  { id: 'sparkles', label: 'Highlight' },
];

const ACCENT_OPTIONS: Array<{ id: FacilityAccent; label: string }> = [
  { id: 'blue', label: 'Royal Blue' },
  { id: 'indigo', label: 'Indigo' },
  { id: 'violet', label: 'Violet' },
  { id: 'amber', label: 'Amber Gold' },
  { id: 'emerald', label: 'Emerald Green' },
  { id: 'sky', label: 'Sky Blue' },
  { id: 'coral', label: 'Coral' },
  { id: 'teal', label: 'Teal' },
  { id: 'pink', label: 'Pink' },
];

const GALLERY_CATEGORIES: PublicGalleryCategory[] = [
  'Classroom',
  'Sports',
  'Events',
  'Labs',
];

const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Scheduled', 'Closed'];

function statusTone(status: EnquiryStatus): 'sky' | 'amber' | 'violet' | 'green' {
  switch (status) {
    case 'New':
      return 'sky';
    case 'Contacted':
      return 'amber';
    case 'Scheduled':
      return 'violet';
    case 'Closed':
      return 'green';
  }
}

export function WebsiteManagerView({
  onPreviewPublicSite,
}: {
  onPreviewPublicSite: () => void;
}) {
  const { getIdToken, showToast, userProfile } = useSchool();
  const isAllowed = userProfile?.role === 'admin' || userProfile?.role === 'principal';

  const [tab, setTab] = useState<ManagerTab>('facilities');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [slides, setSlides] = useState<HomeSlide[]>([]);
  const [facilities, setFacilities] = useState<SchoolFacility[]>([]);
  const [gallery, setGallery] = useState<PublicGalleryPhoto[]>([]);
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>([]);
  const [galleryFilter, setGalleryFilter] = useState<'All' | PublicGalleryCategory>('All');
  const [enquiryFilter, setEnquiryFilter] = useState<'All' | EnquiryStatus>('All');

  // Slide modal
  const [editingSlide, setEditingSlide] = useState<Partial<HomeSlide> | null>(null);
  const [slideFile, setSlideFile] = useState<File | null>(null);

  // Facility modal
  const [editingFacility, setEditingFacility] = useState<Partial<SchoolFacility> | null>(null);
  const [facilityFile, setFacilityFile] = useState<File | null>(null);

  // Gallery modal
  const [editingPhoto, setEditingPhoto] = useState<Partial<PublicGalleryPhoto> | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchPublicSiteData();
      setSettings(data.settings);
      setSlides(data.slides);
      setFacilities(data.facilities);
      setGallery(data.gallery);
      if (isAllowed) {
        const list = await fetchAdmissionEnquiries();
        setEnquiries(list);
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to load website data.');
    } finally {
      setLoading(false);
    }
  }, [isAllowed, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredGallery = useMemo(
    () =>
      galleryFilter === 'All'
        ? gallery
        : gallery.filter((g) => g.category === galleryFilter),
    [gallery, galleryFilter]
  );

  const filteredEnquiries = useMemo(
    () =>
      enquiryFilter === 'All'
        ? enquiries
        : enquiries.filter((e) => e.status === enquiryFilter),
    [enquiries, enquiryFilter]
  );

  const ensureInit = async (target: 'slides' | 'facilities' | 'gallery') => {
    if (!settings) return null;
    const next = await ensureCollectionInitialized(target, settings);
    setSettings(next);
    return next;
  };

  // --- Slides CRUD ---
  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide?.title?.trim()) {
      showToast('error', 'Please enter a slide heading.');
      return;
    }
    setSaving(true);
    try {
      await ensureInit('slides');
      let finalUrl = editingSlide.imageUrl ?? '';
      if (slideFile) {
        const token = await getIdToken();
        finalUrl = await uploadSiteImageFile(slideFile, token);
      }
      const saved = await saveHomeSlide({
        id: editingSlide.id,
        title: editingSlide.title.trim(),
        subtitle: editingSlide.subtitle?.trim() ?? '',
        ctaLabel: editingSlide.ctaLabel?.trim() || 'Admission Enquiry',
        imageUrl: finalUrl,
        alt: editingSlide.alt?.trim() || editingSlide.title.trim(),
        order: editingSlide.order ?? slides.length + 1,
        hidden: Boolean(editingSlide.hidden),
      });
      setSlides((prev) => {
        const exists = prev.some((s) => s.id === saved.id);
        const updated = exists
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [...prev, saved];
        return updated.sort((a, b) => a.order - b.order);
      });
      setEditingSlide(null);
      setSlideFile(null);
      showToast('success', 'Hero slide saved permanently.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save slide.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSlideHidden = async (slide: HomeSlide) => {
    setSaving(true);
    try {
      await ensureInit('slides');
      const saved = await saveHomeSlide({ ...slide, hidden: !slide.hidden });
      setSlides((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      showToast('success', saved.hidden ? 'Slide hidden from home page.' : 'Slide visible on home page.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update slide.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSlide = async (slide: HomeSlide) => {
    setSaving(true);
    try {
      await ensureInit('slides');
      await removeHomeSlide(slide.id);
      setSlides((prev) => prev.filter((s) => s.id !== slide.id));
      showToast('success', 'Slide deleted.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete slide.');
    } finally {
      setSaving(false);
    }
  };

  // --- About & Contact Settings ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await saveSiteSettings(settings);
      showToast('success', 'School about & contact details saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  // --- Facilities CRUD ---
  const handleSaveFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFacility?.title?.trim() || !editingFacility?.description?.trim()) {
      showToast('error', 'Please enter both facility title and description.');
      return;
    }
    setSaving(true);
    try {
      await ensureInit('facilities');
      let finalUrl = editingFacility.imageUrl ?? '';
      if (facilityFile) {
        const token = await getIdToken();
        finalUrl = await uploadSiteImageFile(facilityFile, token);
      }
      const saved = await saveSchoolFacility({
        id: editingFacility.id,
        slug: editingFacility.slug || editingFacility.title.trim(),
        title: editingFacility.title.trim(),
        description: editingFacility.description.trim(),
        icon: editingFacility.icon ?? 'sparkles',
        accent: editingFacility.accent ?? 'blue',
        imageUrl: finalUrl,
        order: editingFacility.order ?? facilities.length + 1,
        hidden: Boolean(editingFacility.hidden),
      });
      setFacilities((prev) => {
        const exists = prev.some((f) => f.id === saved.id);
        const updated = exists
          ? prev.map((f) => (f.id === saved.id ? saved : f))
          : [...prev, saved];
        return updated.sort((a, b) => a.order - b.order);
      });
      setEditingFacility(null);
      setFacilityFile(null);
      showToast('success', 'Facility saved permanently.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save facility.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFacilityHidden = async (fac: SchoolFacility) => {
    setSaving(true);
    try {
      await ensureInit('facilities');
      const saved = await saveSchoolFacility({ ...fac, hidden: !fac.hidden });
      setFacilities((prev) => prev.map((f) => (f.id === saved.id ? saved : f)));
      showToast(
        'success',
        saved.hidden ? `${saved.title} hidden on public site.` : `${saved.title} visible on public site.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update facility.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFacility = async (fac: SchoolFacility) => {
    setSaving(true);
    try {
      await ensureInit('facilities');
      await removeSchoolFacility(fac.id);
      setFacilities((prev) => prev.filter((f) => f.id !== fac.id));
      showToast('success', 'Facility removed.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete facility.');
    } finally {
      setSaving(false);
    }
  };

  // --- Public Gallery CRUD ---
  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto?.title?.trim()) {
      showToast('error', 'Please enter a photo title.');
      return;
    }
    setSaving(true);
    try {
      await ensureInit('gallery');
      let finalUrl = editingPhoto.imageUrl ?? '';
      if (photoFile) {
        const token = await getIdToken();
        finalUrl = await uploadSiteImageFile(photoFile, token);
      }
      if (!finalUrl) {
        showToast('error', 'Please upload a photo.');
        setSaving(false);
        return;
      }
      const saved = await savePublicGalleryPhoto({
        id: editingPhoto.id,
        title: editingPhoto.title.trim(),
        caption: editingPhoto.caption?.trim() ?? '',
        category: editingPhoto.category ?? 'Events',
        imageUrl: finalUrl,
        order: editingPhoto.order ?? gallery.length + 1,
      });
      setGallery((prev) => {
        const exists = prev.some((g) => g.id === saved.id);
        const updated = exists
          ? prev.map((g) => (g.id === saved.id ? saved : g))
          : [...prev, saved];
        return updated.sort((a, b) => a.order - b.order);
      });
      setEditingPhoto(null);
      setPhotoFile(null);
      showToast('success', 'Gallery photo saved permanently.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePhoto = async (photo: PublicGalleryPhoto) => {
    setSaving(true);
    try {
      await ensureInit('gallery');
      await removePublicGalleryPhoto(photo.id);
      setGallery((prev) => prev.filter((g) => g.id !== photo.id));
      showToast('success', 'Photo deleted from public gallery.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete photo.');
    } finally {
      setSaving(false);
    }
  };

  // --- Admission Enquiries ---
  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    try {
      await updateAdmissionEnquiryStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      showToast('success', `Enquiry marked as ${status}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await removeAdmissionEnquiry(id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      showToast('success', 'Enquiry deleted.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete enquiry.');
    }
  };

  if (!isAllowed) {
    return (
      <EmptyState
        icon={Building2}
        title="Admin Access Only"
        description="Only Admin and Principal accounts can manage public home page photos, facilities, and enquiries."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="vp-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899] text-white grid place-items-center shrink-0 shadow-md shadow-violet-500/25">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              School Website &amp; Facilities
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Upload, replace, hide, or delete home page banners, campus facilities, gallery photos &amp; admission enquiries.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPreviewPublicSite}
          className="vp-btn-primary inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Preview Public Site</span>
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl vp-glass border border-slate-200/70 dark:border-slate-800 vp-scroll-x max-w-full w-fit">
        {(
          [
            { id: 'facilities', label: `Facilities (${facilities.length})` },
            { id: 'slides', label: `Hero & About (${slides.length})` },
            { id: 'gallery', label: `Public Gallery (${gallery.length})` },
            { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
          ] as Array<{ id: ManagerTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'vp-btn-primary shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="vp-card p-12 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED]" />
          <span>Loading website content...</span>
        </div>
      ) : null}

      {/* TAB: FACILITIES */}
      {!loading && tab === 'facilities' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Campus Facilities
            </h2>
            <button
              type="button"
              onClick={() => {
                setFacilityFile(null);
                setEditingFacility({
                  title: '',
                  description: '',
                  icon: 'sparkles',
                  accent: 'blue',
                  imageUrl: '',
                  order: facilities.length + 1,
                  hidden: false,
                });
              }}
              className="vp-btn-primary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Facility</span>
            </button>
          </div>

          {facilities.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No facilities yet"
              description="Add campus facilities like Smart Classrooms, Labs, Library, or Bus GPS."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {facilities.map((fac) => {
                const Icon = FACILITY_ICON_MAP[fac.icon] ?? FACILITY_ICON_MAP.sparkles;
                const style = FACILITY_ACCENT_STYLES[fac.accent] ?? FACILITY_ACCENT_STYLES.blue;
                const resolved = resolveSiteMediaUrl(fac.imageUrl);
                return (
                  <div
                    key={fac.id}
                    className={`vp-card overflow-hidden flex flex-col ${
                      fac.hidden ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="aspect-[16/9] relative overflow-hidden bg-slate-100 dark:bg-[#0B1020]">
                      {resolved ? (
                        <img
                          src={resolved}
                          alt={fac.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <FacilityVisualFallback
                          icon={fac.icon}
                          accent={fac.accent}
                          title={fac.title}
                        />
                      )}
                      <div
                        className={`absolute bottom-3 left-3 w-10 h-10 rounded-xl ${style.badge} text-white grid place-items-center shadow-md`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      {fac.hidden && (
                        <div className="absolute top-3 right-3">
                          <StatusBadge tone="slate">Hidden</StatusBadge>
                        </div>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div className="flex-1">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {fac.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed line-clamp-2">
                          {fac.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setFacilityFile(null);
                            setEditingFacility({ ...fac });
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-[#0B1020]/70 hover:bg-violet-500/15 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit / Photo</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleFacilityHidden(fac)}
                          title={fac.hidden ? 'Show on home page' : 'Hide from home page'}
                          aria-label={fac.hidden ? 'Show facility' : 'Hide facility'}
                          className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B1020]/70 hover:bg-amber-500/20 text-slate-700 dark:text-slate-200 grid place-items-center cursor-pointer"
                        >
                          {fac.hidden ? (
                            <Eye className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-amber-600" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDeleteFacility(fac)}
                          title="Delete facility"
                          aria-label="Delete facility"
                          className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 grid place-items-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: HERO SLIDES & ABOUT */}
      {!loading && tab === 'slides' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Home Page Hero Slider
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSlideFile(null);
                  setEditingSlide({
                    title: '',
                    subtitle: '',
                    ctaLabel: 'Admission Enquiry',
                    imageUrl: 'preset:classroom',
                    alt: '',
                    order: slides.length + 1,
                    hidden: false,
                  });
                }}
                className="vp-btn-primary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Slide</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {slides.map((slide) => {
                const resolved = resolveSiteMediaUrl(slide.imageUrl);
                return (
                  <div
                    key={slide.id}
                    className={`vp-card overflow-hidden flex flex-col ${slide.hidden ? 'opacity-60' : ''}`}
                  >
                    <div className="aspect-[16/9] bg-slate-200 dark:bg-[#0B1020] relative overflow-hidden">
                      {resolved ? (
                        <img
                          src={resolved}
                          alt={slide.alt || slide.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full vp-login-bg" />
                      )}
                      {slide.hidden && (
                        <div className="absolute top-3 right-3">
                          <StatusBadge tone="slate">Hidden</StatusBadge>
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div className="flex-1">
                        <div className="text-[11px] font-mono-num font-semibold text-[#7C3AED] dark:text-[#F5B942]">
                          Slide #{slide.order}
                        </div>
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5 line-clamp-2">
                          {slide.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setSlideFile(null);
                            setEditingSlide({ ...slide });
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-[#0B1020]/70 hover:bg-violet-500/15 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit / Photo</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleSlideHidden(slide)}
                          aria-label={slide.hidden ? 'Show slide' : 'Hide slide'}
                          className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B1020]/70 text-slate-700 dark:text-slate-200 grid place-items-center cursor-pointer"
                        >
                          {slide.hidden ? (
                            <Eye className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-amber-600" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDeleteSlide(slide)}
                          aria-label="Delete slide"
                          className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 grid place-items-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* About & Contact Form */}
          {settings && (
            <form onSubmit={handleSaveSettings} className="vp-card p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  About the School &amp; Contact Details
                </h2>
                <button
                  type="submit"
                  disabled={saving}
                  className="vp-btn-primary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    School Name
                  </label>
                  <input
                    type="text"
                    value={settings.schoolName}
                    onChange={(e) => setSettings({ ...settings, schoolName: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Campus Tagline
                  </label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    About Heading
                  </label>
                  <input
                    type="text"
                    value={settings.aboutHeading}
                    onChange={(e) => setSettings({ ...settings, aboutHeading: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    About Description
                  </label>
                  <textarea
                    rows={3}
                    value={settings.aboutBody}
                    onChange={(e) => setSettings({ ...settings, aboutBody: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Principal Quote
                  </label>
                  <textarea
                    rows={2}
                    value={settings.principalQuote}
                    onChange={(e) => setSettings({ ...settings, principalQuote: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Principal Name &amp; Title
                  </label>
                  <input
                    type="text"
                    value={settings.principalName}
                    onChange={(e) => setSettings({ ...settings, principalName: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Campus Address
                  </label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Admissions Phone
                  </label>
                  <input
                    type="text"
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Admissions Email
                  </label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Office Hours
                  </label>
                  <input
                    type="text"
                    value={settings.officeHours}
                    onChange={(e) => setSettings({ ...settings, officeHours: e.target.value })}
                    className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                  />
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB: PUBLIC GALLERY */}
      {!loading && tab === 'gallery' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 vp-scroll-x max-w-full">
              {(['All', ...GALLERY_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGalleryFilter(cat)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryFilter === cat
                      ? 'bg-gradient-to-r from-[#EC4899] to-[#7C3AED] text-white shadow-sm'
                      : 'vp-glass text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setPhotoFile(null);
                setEditingPhoto({
                  title: '',
                  caption: '',
                  category: galleryFilter === 'All' ? 'Events' : galleryFilter,
                  imageUrl: '',
                  order: gallery.length + 1,
                });
              }}
              className="vp-btn-primary inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Photo</span>
            </button>
          </div>

          {filteredGallery.length === 0 ? (
            <EmptyState
              icon={Camera}
              title="No photos in this category"
              description="Upload campus photos to showcase on the public home page gallery."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredGallery.map((photo) => (
                <div key={photo.id} className="vp-card overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-slate-100 dark:bg-[#0B1020] relative overflow-hidden">
                    <img
                      src={resolveSiteMediaUrl(photo.imageUrl)}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <StatusBadge tone="pink">{photo.category}</StatusBadge>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-3">
                    <div className="flex-1">
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {photo.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                        {photo.caption}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoFile(null);
                          setEditingPhoto({ ...photo });
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-[#0B1020]/70 hover:bg-pink-500/15 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Replace / Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleDeletePhoto(photo)}
                        aria-label="Delete photo"
                        className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 grid place-items-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: ADMISSION ENQUIRIES */}
      {!loading && tab === 'enquiries' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 vp-scroll-x max-w-full">
            {(['All', ...ENQUIRY_STATUSES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setEnquiryFilter(s)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  enquiryFilter === s
                    ? 'vp-btn-primary shadow-sm'
                    : 'vp-glass text-slate-600 dark:text-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {filteredEnquiries.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No admission enquiries yet"
              description="Enquiries submitted from the public home page will appear here immediately."
            />
          ) : (
            <div className="vp-card overflow-x-auto vp-scroll">
              <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold">
                    <th className="py-3.5 px-4">Parent &amp; Student</th>
                    <th className="py-3.5 px-4">Class</th>
                    <th className="py-3.5 px-4">Contact</th>
                    <th className="py-3.5 px-4">Message</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {filteredEnquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {enq.parentName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Student: {enq.studentName}
                        </div>
                        {enq.createdAtLabel && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {enq.createdAtLabel}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge tone="violet">{enq.classApplying}</StatusBadge>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono-num text-xs font-semibold text-slate-900 dark:text-white">
                          {enq.phone}
                        </div>
                        {enq.email && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 break-all">
                            {enq.email}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs text-xs text-slate-600 dark:text-slate-300">
                        {enq.message || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <StatusBadge tone={statusTone(enq.status)}>{enq.status}</StatusBadge>
                          <select
                            aria-label={`Update status for ${enq.parentName}`}
                            value={enq.status}
                            onChange={(e) =>
                              handleStatusChange(enq.id, e.target.value as EnquiryStatus)
                            }
                            className="vp-input px-2 py-1 rounded-lg text-[11px]"
                          >
                            {ENQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteEnquiry(enq.id)}
                          aria-label="Delete enquiry"
                          className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 inline-grid place-items-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: SLIDE EDITOR */}
      {editingSlide && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveSlide}
            className="vp-modal w-full max-w-lg max-h-[90dvh] vp-scroll p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {editingSlide.id ? 'Edit Hero Slide' : 'Add Hero Slide'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                required
                placeholder="Heading"
                value={editingSlide.title ?? ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, title: e.target.value })}
                className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
              />
              <textarea
                rows={2}
                placeholder="Subtitle"
                value={editingSlide.subtitle ?? ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, subtitle: e.target.value })}
                className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Button Label"
                  value={editingSlide.ctaLabel ?? 'Admission Enquiry'}
                  onChange={(e) => setEditingSlide({ ...editingSlide, ctaLabel: e.target.value })}
                  className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Order"
                  value={editingSlide.order ?? 1}
                  onChange={(e) =>
                    setEditingSlide({ ...editingSlide, order: Number(e.target.value) || 1 })
                  }
                  className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm font-mono-num"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-[#0B1020]/60 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#7C3AED]" />
                  <span>Slide Photo (Upload to Replace)</span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSlideFile(e.target.files?.[0] ?? null)}
                  className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-violet-50 dark:file:bg-violet-950/60 file:text-[#7C3AED] dark:file:text-violet-300 file:font-semibold"
                />
                {editingSlide.imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setSlideFile(null);
                      setEditingSlide({ ...editingSlide, imageUrl: '' });
                    }}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    Remove current photo
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="vp-btn-primary min-h-[42px] px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Slide'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: FACILITY EDITOR */}
      {editingFacility && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveFacility}
            className="vp-modal w-full max-w-lg max-h-[90dvh] vp-scroll p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {editingFacility.id ? 'Edit Facility' : 'Add Facility'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingFacility(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                required
                maxLength={100}
                placeholder="Facility Name (e.g. Robotics Lab)"
                value={editingFacility.title ?? ''}
                onChange={(e) => setEditingFacility({ ...editingFacility, title: e.target.value })}
                className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
              />
              <textarea
                rows={2}
                required
                maxLength={260}
                placeholder="2-line description"
                value={editingFacility.description ?? ''}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, description: e.target.value })
                }
                className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Icon
                  </label>
                  <select
                    value={editingFacility.icon ?? 'sparkles'}
                    onChange={(e) =>
                      setEditingFacility({
                        ...editingFacility,
                        icon: e.target.value as FacilityIconKey,
                      })
                    }
                    className="w-full vp-input px-3 py-2 rounded-xl text-xs"
                  >
                    {ICON_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Card Accent Color
                  </label>
                  <select
                    value={editingFacility.accent ?? 'blue'}
                    onChange={(e) =>
                      setEditingFacility({
                        ...editingFacility,
                        accent: e.target.value as FacilityAccent,
                      })
                    }
                    className="w-full vp-input px-3 py-2 rounded-xl text-xs"
                  >
                    {ACCENT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-[#0B1020]/60 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#EC4899]" />
                  <span>Facility Photo (Optional — Upload to Replace)</span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFacilityFile(e.target.files?.[0] ?? null)}
                  className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-pink-50 dark:file:bg-pink-950/60 file:text-pink-700 dark:file:text-pink-300 file:font-semibold"
                />
                {editingFacility.imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setFacilityFile(null);
                      setEditingFacility({ ...editingFacility, imageUrl: '' });
                    }}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    Remove photo (use colorful illustration)
                  </button>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingFacility.hidden)}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, hidden: e.target.checked })
                  }
                />
                <span>Hide from public home page</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingFacility(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="vp-btn-primary min-h-[42px] px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Facility'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: GALLERY PHOTO EDITOR */}
      {editingPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSavePhoto}
            className="vp-modal w-full max-w-lg max-h-[90dvh] vp-scroll p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {editingPhoto.id ? 'Edit / Replace Photo' : 'Upload Public Gallery Photo'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                required
                maxLength={120}
                placeholder="Photo Title"
                value={editingPhoto.title ?? ''}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
                className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
              />
              <textarea
                rows={2}
                maxLength={300}
                placeholder="Short Caption"
                value={editingPhoto.caption ?? ''}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })}
                className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
              />
              <select
                value={editingPhoto.category ?? 'Events'}
                onChange={(e) =>
                  setEditingPhoto({
                    ...editingPhoto,
                    category: e.target.value as PublicGalleryCategory,
                  })
                }
                className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
              >
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-[#0B1020]/60 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-[#EC4899]" />
                  <span>Choose Photo File</span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                  className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-pink-50 dark:file:bg-pink-950/60 file:text-pink-700 dark:file:text-pink-300 file:font-semibold"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="vp-btn-primary min-h-[42px] px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Photo'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
