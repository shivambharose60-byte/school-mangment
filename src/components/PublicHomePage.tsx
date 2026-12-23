import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Quote,
  Sun,
  X,
  ZoomIn,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import {
  DEFAULT_FACILITIES,
  DEFAULT_HOME_SLIDES,
  DEFAULT_PUBLIC_GALLERY,
  DEFAULT_SITE_SETTINGS,
  resolveSiteMediaUrl,
} from '../data/publicSiteDefaults';
import { SITE_TRANSLATIONS } from '../data/publicSiteTranslations';
import {
  HomeSlide,
  PublicGalleryCategory,
  PublicGalleryPhoto,
  SchoolFacility,
  SiteLang,
  SiteSettings,
} from '../types/publicSite';
import { fetchPublicSiteData, submitAdmissionEnquiry } from '../utils/publicSiteApi';
import { VidyaCrestLogo } from './BrandAssets';
import {
  FACILITY_ACCENT_STYLES,
  FACILITY_ICON_MAP,
  FacilityVisualFallback,
} from './FacilityIllustrations';

const GALLERY_FILTERS: Array<'All' | PublicGalleryCategory> = [
  'All',
  'Classroom',
  'Sports',
  'Events',
  'Labs',
];

const CLASS_OPTIONS = [
  'Nursery',
  'Jr. KG',
  'Sr. KG',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
];

const LANG_OPTIONS: Array<{ id: SiteLang; label: string }> = [
  { id: 'en', label: 'EN' },
  { id: 'mr', label: 'मराठी' },
  { id: 'hi', label: 'हिन्दी' },
];

interface PublicHomePageProps {
  onOpenLogin: () => void;
  previewMode?: boolean;
  onExitPreview?: () => void;
}

function ResilientPhoto({
  src,
  alt,
  className,
  eager = false,
  fallback,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function PublicHomePage({
  onOpenLogin,
  previewMode = false,
  onExitPreview,
}: PublicHomePageProps) {
  const { theme, toggleTheme } = useSchool();

  const [lang, setLang] = useState<SiteLang>(() => {
    try {
      const saved = window.localStorage.getItem('vidya-prime-lang');
      if (saved === 'en' || saved === 'mr' || saved === 'hi') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'en';
  });

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [slides, setSlides] = useState<HomeSlide[]>(DEFAULT_HOME_SLIDES);
  const [facilities, setFacilities] = useState<SchoolFacility[]>(DEFAULT_FACILITIES);
  const [gallery, setGallery] = useState<PublicGalleryPhoto[]>(DEFAULT_PUBLIC_GALLERY);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [galleryFilter, setGalleryFilter] = useState<'All' | PublicGalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Enquiry form state
  const [parentName, setParentName] = useState('');
  const [studentName, setStudentName] = useState('');
  const [classApplying, setClassApplying] = useState('Class 1');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);

  const t = SITE_TRANSLATIONS[lang];

  const handleSetLang = (next: SiteLang) => {
    setLang(next);
    try {
      window.localStorage.setItem('vidya-prime-lang', next);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    let active = true;
    fetchPublicSiteData().then((data) => {
      if (!active) return;
      setSettings(data.settings);
      setSlides(data.slides);
      setFacilities(data.facilities);
      setGallery(data.gallery);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleSlides = useMemo(
    () => slides.filter((s) => !s.hidden).sort((a, b) => a.order - b.order),
    [slides]
  );

  const visibleFacilities = useMemo(
    () => facilities.filter((f) => !f.hidden).sort((a, b) => a.order - b.order),
    [facilities]
  );

  const filteredGallery = useMemo(() => {
    const sorted = [...gallery].sort((a, b) => a.order - b.order);
    if (galleryFilter === 'All') return sorted;
    return sorted.filter((item) => item.category === galleryFilter);
  }, [gallery, galleryFilter]);

  useEffect(() => {
    if (activeSlide >= visibleSlides.length && visibleSlides.length > 0) {
      setActiveSlide(0);
    }
  }, [activeSlide, visibleSlides.length]);

  useEffect(() => {
    if (isPaused || visibleSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % visibleSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, visibleSlides.length]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredGallery.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredGallery.length) % filteredGallery.length
        );
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredGallery.length]);

  const scrollToSection = useCallback((id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const getLocalizedSlideText = (slide: HomeSlide) => {
    const localized = t.slideCopy[slide.id];
    if (localized && lang !== 'en') {
      return localized;
    }
    return {
      title: slide.title,
      subtitle: slide.subtitle,
      cta: slide.ctaLabel || t.hero.enquiryBtn,
    };
  };

  const getLocalizedFacilityText = (fac: SchoolFacility) => {
    const localized = t.facilityCopy[fac.slug];
    if (localized && lang !== 'en') {
      return localized;
    }
    return {
      title: fac.title,
      description: fac.description,
    };
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryError('');

    const cleanPhone = phone.replace(/[^0-9+\-\s]/g, '').trim();
    if (!parentName.trim() || !studentName.trim() || cleanPhone.replace(/\D/g, '').length < 8) {
      setEnquiryError(t.enquiry.validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitAdmissionEnquiry({
        parentName,
        studentName,
        classApplying,
        phone: cleanPhone,
        email,
        message,
      });
      setEnquirySubmitted(true);
      setParentName('');
      setStudentName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setEnquiryError('Could not save your enquiry right now. Please call our admissions desk.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentSlide = visibleSlides[activeSlide] ?? DEFAULT_HOME_SLIDES[0];
  const currentSlideText = getLocalizedSlideText(currentSlide);
  const currentLightboxItem =
    lightboxIndex !== null ? filteredGallery[lightboxIndex] ?? null : null;

  return (
    <div className="min-h-dvh vp-canvas-bg text-slate-900 dark:text-slate-100 overflow-x-clip">
      {/* Preview Mode Banner for signed-in Admin/Principal */}
      {previewMode && onExitPreview && (
        <div className="bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#EC4899] text-white px-4 py-2 text-xs font-semibold flex items-center justify-between gap-3">
          <span>Previewing Public Home Page</span>
          <button
            type="button"
            onClick={onExitPreview}
            className="px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Back to Admin Panel
          </button>
        </div>
      )}

      {/* Top Bar Contract: [Brand] — [4 clean nav links] — [1 primary Login CTA] */}
      <header
        className="sticky top-0 z-40 vp-glass border-b border-slate-200/70 dark:border-slate-800/80"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] rounded-lg"
          >
            <VidyaCrestLogo size={36} />
            <span className="font-display text-lg font-extrabold tracking-tight vp-gradient-text whitespace-nowrap shrink-0">
              {settings.schoolName}
            </span>
          </a>

          {/* Zone 2: 4 concise nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#2563EB] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.about}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('facilities')}
              className="hover:text-[#7C3AED] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.facilities}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('gallery')}
              className="hover:text-[#EC4899] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.gallery}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('admissions')}
              className="hover:text-[#2563EB] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.admissions}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={previewMode && onExitPreview ? onExitPreview : onOpenLogin}
              className="vp-btn-primary inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{previewMode ? 'Dashboard' : t.nav.login}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-10 h-10 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-[#151B2E]/80 text-slate-700 dark:text-slate-200 grid place-items-center shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="md:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#151B2E]/95 backdrop-blur-xl px-4 py-4 space-y-3"
            >
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['about', t.nav.about],
                    ['facilities', t.nav.facilities],
                    ['gallery', t.nav.gallery],
                    ['admissions', t.nav.admissions],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollToSection(id)}
                    className="min-h-[44px] px-3 rounded-xl bg-slate-100/80 dark:bg-[#0B1020]/60 text-sm font-semibold text-slate-800 dark:text-slate-100 text-left cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1020]/70">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSetLang(opt.id)}
                      className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        lang === opt.id
                          ? 'bg-white dark:bg-[#151B2E] text-[#7C3AED] dark:text-[#F5B942] shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1020] grid place-items-center text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-[#F5B942]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#7C3AED]" />
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="top">
        {/* 1. HERO SLIDER */}
        <section
          className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] bg-[#0B1020] overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          aria-label="School showcase slider"
        >
          {/* Slide Imagery */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0.25, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <ResilientPhoto
                src={resolveSiteMediaUrl(currentSlide.imageUrl)}
                alt={currentSlide.alt || currentSlideText.title}
                eager
                className="w-full h-full object-cover object-center"
                fallback={
                  <div className="w-full h-full vp-login-bg" />
                }
              />
            </motion.div>
          </AnimatePresence>

          {/* Measured Contrast Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/90 via-[#0B1020]/50 to-[#0B1020]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/80 via-[#0B1020]/35 to-transparent"
          />

          {/* Hero Toolbar (Language & Theme controls kept out of Top Bar contract) */}
          <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#FDE68A] tracking-wide">
              {settings.tagline}
            </span>
            <div className="hidden sm:flex items-center gap-2">
              <div
                role="group"
                aria-label="Select language"
                className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#0B1020]/55 backdrop-blur-md border border-white/20"
              >
                <Globe className="w-3.5 h-3.5 text-[#FDE68A] ml-1.5 mr-1 shrink-0" />
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSetLang(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      lang === opt.id
                        ? 'bg-white text-[#0B1020] shadow-xs'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-9 h-9 rounded-xl bg-[#0B1020]/55 backdrop-blur-md border border-white/20 text-white grid place-items-center hover:bg-[#0B1020]/75 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[#F5B942]" />
                ) : (
                  <Moon className="w-4 h-4 text-white" />
                )}
              </button>
            </div>
          </div>

          {/* Hero Copy Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 pb-20 sm:pb-24 flex flex-col justify-end min-h-[470px] sm:min-h-[530px] lg:min-h-[570px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentSlide.id}-${lang}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-2xl space-y-5"
              >
                <h1
                  className="font-display font-extrabold text-white tracking-tight text-balance"
                  style={{ fontSize: 'clamp(2.15rem, 4.4vw, 3.65rem)', lineHeight: 1.1 }}
                >
                  {currentSlideText.title}
                </h1>
                <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-xl">
                  {currentSlideText.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('admissions')}
                    className="vp-btn-primary inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{currentSlideText.cta}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('facilities')}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.hero.exploreFacilities}</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slider Controls */}
            {visibleSlides.length > 1 && (
              <div className="mt-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {visibleSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeSlide
                          ? 'w-10 bg-gradient-to-r from-[#F5B942] via-[#EC4899] to-[#7C3AED]'
                          : 'w-2.5 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev - 1 + visibleSlides.length) % visibleSlides.length
                      )
                    }
                    aria-label={t.hero.prevSlide}
                    className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white grid place-items-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlide((prev) => (prev + 1) % visibleSlides.length)
                    }
                    aria-label={t.hero.nextSlide}
                    className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white grid place-items-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 2. ABOUT THE SCHOOL */}
        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 vp-card p-2 overflow-hidden min-h-[280px] sm:min-h-[360px]"
            >
              <div className="w-full h-full rounded-[14px] overflow-hidden">
                <ResilientPhoto
                  src={resolveSiteMediaUrl('preset:building')}
                  alt="Vidya Prime School building and sunlit green campus"
                  className="w-full h-full object-cover"
                  fallback={<div className="w-full h-full vp-login-bg" />}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center space-y-5"
            >
              <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#F5B942]">
                {t.about.kicker}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
                {settings.aboutHeading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-prose">
                {settings.aboutBody}
              </p>

              {settings.principalQuote && (
                <div className="vp-card p-5 sm:p-6 space-y-2.5">
                  <Quote className="w-5 h-5 text-[#F5B942]" />
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed italic">
                    “{settings.principalQuote}”
                  </p>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {settings.principalName}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* 4-column Campus Highlights Row */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {t.about.stats.map((stat, idx) => {
              const gradients = [
                'from-[#2563EB] to-indigo-600',
                'from-[#7C3AED] to-purple-600',
                'from-[#EC4899] to-rose-500',
                'from-[#F5B942] to-amber-600',
              ];
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="vp-card p-5 sm:p-6 space-y-1.5"
                >
                  <div
                    className={`font-display text-2xl sm:text-3xl font-extrabold tabular-nums bg-gradient-to-r ${gradients[idx % gradients.length]} bg-clip-text text-transparent`}
                  >
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                    {stat.label}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 3. SCHOOL FACILITIES */}
        <section
          id="facilities"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-slate-200/70 dark:border-slate-800/80"
        >
          <div className="max-w-2xl mb-10 space-y-2.5">
            <div className="text-xs font-semibold text-[#2563EB] dark:text-[#F5B942]">
              {t.facilities.kicker}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
              {t.facilities.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.facilities.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleFacilities.map((fac, idx) => {
              const Icon = FACILITY_ICON_MAP[fac.icon] ?? FACILITY_ICON_MAP.sparkles;
              const style = FACILITY_ACCENT_STYLES[fac.accent] ?? FACILITY_ACCENT_STYLES.blue;
              const text = getLocalizedFacilityText(fac);
              const resolvedImg = resolveSiteMediaUrl(fac.imageUrl);

              return (
                <motion.article
                  key={fac.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                  className={`vp-card vp-card-hover overflow-hidden flex flex-col group ${style.ring}`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden relative bg-slate-100 dark:bg-[#0B1020]">
                    <ResilientPhoto
                      src={resolvedImg}
                      alt={text.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      fallback={
                        <FacilityVisualFallback
                          icon={fac.icon}
                          accent={fac.accent}
                          title={text.title}
                        />
                      }
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
                    />
                    <div
                      className={`absolute bottom-3 left-3 w-11 h-11 rounded-2xl ${style.badge} text-white grid place-items-center shadow-lg`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                      {text.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {text.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* 4. PHOTO GALLERY WITH FILTERS & LIGHTBOX */}
        <section
          id="gallery"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-slate-200/70 dark:border-slate-800/80"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl space-y-2.5">
              <div className="text-xs font-semibold text-[#EC4899] dark:text-pink-400">
                {t.gallery.kicker}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
                {t.gallery.heading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                {t.gallery.subtitle}
              </p>
            </div>

            {/* Interactive Filter Tabs */}
            <div
              role="group"
              aria-label="Filter gallery photos"
              className="inline-flex items-center gap-1 p-1.5 rounded-2xl vp-glass border border-slate-200/70 dark:border-slate-800 vp-scroll-x max-w-full"
            >
              {GALLERY_FILTERS.map((cat) => {
                const active = galleryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setGalleryFilter(cat);
                      setLightboxIndex(null);
                    }}
                    className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#EC4899] to-[#7C3AED] text-white shadow-md shadow-pink-500/25'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t.gallery.filters[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredGallery.length === 0 ? (
            <div className="vp-card p-12 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.gallery.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredGallery.map((photo, idx) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.2) }}
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-[4/3] w-full vp-card overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EC4899]"
                >
                  <ResilientPhoto
                    src={resolveSiteMediaUrl(photo.imageUrl)}
                    alt={photo.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    fallback={
                      <div className="w-full h-full bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899]" />
                    }
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/85 via-[#0B1020]/20 to-transparent opacity-90 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md text-white grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-4 h-4" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white space-y-1">
                    <div className="text-[11px] font-semibold text-[#FDE68A]">
                      {t.gallery.filters[photo.category]}
                    </div>
                    <div className="font-display text-base font-bold leading-snug">
                      {photo.title}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </section>

        {/* 5. ADMISSION ENQUIRY FORM & CONTACT DETAILS */}
        <section
          id="admissions"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 border-t border-slate-200/70 dark:border-slate-800/80"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Contact Info Panel */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#F5B942]">
                  {t.enquiry.kicker}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
                  {t.enquiry.contactTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.enquiry.subtitle}
                </p>
              </div>

              <div className="vp-card p-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white grid place-items-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.enquiry.addressLabel}
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 leading-relaxed">
                      {settings.address}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 text-white grid place-items-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.enquiry.phoneLabel}
                    </div>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="text-sm font-mono-num font-semibold text-slate-900 dark:text-white hover:text-[#2563EB] dark:hover:text-[#F5B942] mt-0.5 inline-block"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EC4899] to-rose-500 text-white grid place-items-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.enquiry.emailLabel}
                    </div>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-sm font-medium text-slate-900 dark:text-white hover:text-[#EC4899] mt-0.5 inline-block break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F5B942] to-amber-600 text-white grid place-items-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.enquiry.hoursLabel}
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                      {settings.officeHours}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Enquiry Form Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-7 vp-card p-6 sm:p-8"
            >
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-5">
                {t.enquiry.heading}
              </h3>

              {enquirySubmitted ? (
                <div className="py-10 px-4 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 text-white grid place-items-center shadow-lg shadow-emerald-500/25">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {t.enquiry.successTitle}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                      {t.enquiry.successBody}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnquirySubmitted(false)}
                    className="vp-btn-primary min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    {t.enquiry.sendAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4" noValidate>
                  {enquiryError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{enquiryError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enq-parent"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {t.enquiry.parentName} *
                      </label>
                      <input
                        id="enq-parent"
                        type="text"
                        required
                        maxLength={120}
                        value={parentName}
                        onChange={(e) => setParentName(e.target.value)}
                        className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enq-student"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {t.enquiry.studentName} *
                      </label>
                      <input
                        id="enq-student"
                        type="text"
                        required
                        maxLength={120}
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enq-class"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {t.enquiry.classApplying} *
                      </label>
                      <select
                        id="enq-class"
                        value={classApplying}
                        onChange={(e) => setClassApplying(e.target.value)}
                        className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                      >
                        {CLASS_OPTIONS.map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="enq-phone"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {t.enquiry.phone} *
                      </label>
                      <input
                        id="enq-phone"
                        type="tel"
                        required
                        maxLength={24}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm font-mono-num"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enq-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {t.enquiry.email}
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enq-msg"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {t.enquiry.message}
                    </label>
                    <textarea
                      id="enq-msg"
                      rows={3}
                      maxLength={1000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full vp-input px-3.5 py-2.5 rounded-xl text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="vp-btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t.enquiry.submitting}</span>
                      </>
                    ) : (
                      <>
                        <span>{t.enquiry.submit}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#0B1020]/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <VidyaCrestLogo size={32} />
            <div>
              <div className="font-display font-bold text-slate-900 dark:text-white text-sm">
                {settings.schoolName}
              </div>
              <p className="mt-0.5">{t.footer.note}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToSection('facilities')}
              className="hover:text-[#7C3AED] dark:hover:text-white transition-colors cursor-pointer"
            >
              {t.nav.facilities}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('gallery')}
              className="hover:text-[#EC4899] dark:hover:text-white transition-colors cursor-pointer"
            >
              {t.nav.gallery}
            </button>
            <button
              type="button"
              onClick={previewMode && onExitPreview ? onExitPreview : onOpenLogin}
              className="font-semibold text-[#2563EB] dark:text-[#F5B942] hover:underline cursor-pointer"
            >
              {t.footer.portalLink}
            </button>
          </div>
        </div>
      </footer>

      {/* Full-Screen Gallery Lightbox */}
      <AnimatePresence>
        {currentLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={currentLightboxItem.title}
            className="fixed inset-0 z-50 bg-[#0B1020]/94 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={t.gallery.close}
              className="absolute top-4 right-4 w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 text-white grid place-items-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {filteredGallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                    );
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 text-white grid place-items-center cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % filteredGallery.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 text-white grid place-items-center cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              className="max-w-5xl w-full flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full max-h-[75dvh] rounded-2xl overflow-hidden bg-black/40 border border-white/10">
                <ResilientPhoto
                  src={resolveSiteMediaUrl(currentLightboxItem.imageUrl)}
                  alt={currentLightboxItem.title}
                  eager
                  className="w-full max-h-[75dvh] object-contain mx-auto"
                  fallback={
                    <div className="w-full h-72 bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899]" />
                  }
                />
              </div>
              <div className="text-center text-white space-y-1 max-w-2xl">
                <div className="text-xs font-semibold text-[#FDE68A]">
                  {t.gallery.filters[currentLightboxItem.category]} · {lightboxIndex + 1} /{' '}
                  {filteredGallery.length}
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold">
                  {currentLightboxItem.title}
                </h3>
                {currentLightboxItem.caption && (
                  <p className="text-xs sm:text-sm text-slate-300">
                    {currentLightboxItem.caption}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
