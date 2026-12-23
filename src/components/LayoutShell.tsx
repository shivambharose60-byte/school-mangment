import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  BookOpen,
  Bot,
  Bus,
  CalendarDays,
  Camera,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Clock,
  CreditCard,
  Globe,
  Info,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { ModuleId } from '../types/school';
import { useISTClock } from '../utils/istTime';
import { VidyaCrestLogo } from './BrandAssets';
import { RoleAccessModal } from './RoleAccessModal';

interface NavItem {
  id: ModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  tint: string;
  activeBg: string;
  activeText: string;
  shadow: string;
}

export const MODULE_THEMES: Record<ModuleId, NavItem> = {
  dashboard: {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    gradient: 'from-[#2563EB] via-[#7C3AED] to-[#EC4899]',
    tint: 'bg-blue-500/12 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300',
    activeBg:
      'bg-gradient-to-r from-[#2563EB]/12 via-[#7C3AED]/10 to-[#EC4899]/10 dark:from-[#2563EB]/25 dark:via-[#7C3AED]/20 dark:to-[#EC4899]/15 border-[#7C3AED]/25 dark:border-[#7C3AED]/40',
    activeText: 'text-[#2563EB] dark:text-white',
    shadow: 'shadow-violet-500/25',
  },
  students: {
    id: 'students',
    label: 'Students',
    icon: Users,
    gradient: 'from-[#2563EB] to-[#4F46E5]',
    tint: 'bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300',
    activeBg:
      'bg-indigo-500/10 dark:bg-indigo-500/20 border-indigo-500/25 dark:border-indigo-400/35',
    activeText: 'text-indigo-700 dark:text-indigo-200',
    shadow: 'shadow-blue-500/25',
  },
  teachers: {
    id: 'teachers',
    label: 'Teachers',
    icon: BookOpen,
    gradient: 'from-[#6366F1] to-[#7C3AED]',
    tint: 'bg-violet-500/12 text-[#7C3AED] dark:bg-violet-500/20 dark:text-violet-300',
    activeBg:
      'bg-violet-500/10 dark:bg-violet-500/20 border-violet-500/25 dark:border-violet-400/35',
    activeText: 'text-[#7C3AED] dark:text-violet-200',
    shadow: 'shadow-violet-500/25',
  },
  // Attendance -> GREEN
  attendance: {
    id: 'attendance',
    label: 'Attendance',
    icon: CheckSquare,
    gradient: 'from-emerald-500 to-green-600',
    tint: 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    activeBg:
      'bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/25 dark:border-emerald-400/35',
    activeText: 'text-emerald-700 dark:text-emerald-200',
    shadow: 'shadow-emerald-500/25',
  },
  // Fees -> AMBER
  fees: {
    id: 'fees',
    label: 'Fees',
    icon: CreditCard,
    gradient: 'from-amber-400 to-amber-600',
    tint: 'bg-amber-500/14 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    activeBg:
      'bg-amber-500/12 dark:bg-amber-500/20 border-amber-500/30 dark:border-amber-400/35',
    activeText: 'text-amber-800 dark:text-amber-200',
    shadow: 'shadow-amber-500/25',
  },
  // Exams -> VIOLET
  exams: {
    id: 'exams',
    label: 'Exams & Results',
    icon: ClipboardList,
    gradient: 'from-[#7C3AED] to-purple-600',
    tint: 'bg-purple-500/12 text-[#7C3AED] dark:bg-purple-500/20 dark:text-purple-300',
    activeBg:
      'bg-purple-500/10 dark:bg-purple-500/20 border-purple-500/25 dark:border-purple-400/35',
    activeText: 'text-purple-700 dark:text-purple-200',
    shadow: 'shadow-purple-500/25',
  },
  // Notices -> CORAL
  notices: {
    id: 'notices',
    label: 'Notices',
    icon: Bell,
    gradient: 'from-[#FB7185] to-[#F97316]',
    tint: 'bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
    activeBg:
      'bg-rose-500/10 dark:bg-rose-500/20 border-rose-500/25 dark:border-rose-400/35',
    activeText: 'text-rose-700 dark:text-rose-200',
    shadow: 'shadow-rose-500/25',
  },
  // Bus -> SKY BLUE
  transport: {
    id: 'transport',
    label: 'Transport & GPS',
    icon: Bus,
    gradient: 'from-sky-400 to-[#0EA5E9]',
    tint: 'bg-sky-500/12 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    activeBg:
      'bg-sky-500/10 dark:bg-sky-500/20 border-sky-500/25 dark:border-sky-400/35',
    activeText: 'text-sky-700 dark:text-sky-200',
    shadow: 'shadow-sky-500/25',
  },
  holidays: {
    id: 'holidays',
    label: 'Holidays',
    icon: CalendarDays,
    gradient: 'from-[#F5B942] to-[#FB7185]',
    tint: 'bg-[#F5B942]/18 text-amber-800 dark:bg-[#F5B942]/20 dark:text-[#F5B942]',
    activeBg:
      'bg-[#F5B942]/14 dark:bg-[#F5B942]/18 border-[#F5B942]/35 dark:border-[#F5B942]/40',
    activeText: 'text-amber-800 dark:text-[#F5B942]',
    shadow: 'shadow-amber-500/25',
  },
  // Gallery -> PINK
  gallery: {
    id: 'gallery',
    label: 'AI Gallery',
    icon: Camera,
    gradient: 'from-[#EC4899] to-pink-600',
    tint: 'bg-pink-500/12 text-[#EC4899] dark:bg-pink-500/20 dark:text-pink-300',
    activeBg:
      'bg-pink-500/10 dark:bg-pink-500/20 border-pink-500/25 dark:border-pink-400/35',
    activeText: 'text-pink-700 dark:text-pink-200',
    shadow: 'shadow-pink-500/25',
  },
  assistant: {
    id: 'assistant',
    label: 'AI Assistant',
    icon: Bot,
    gradient: 'from-[#2563EB] via-[#7C3AED] to-[#EC4899]',
    tint: 'bg-indigo-500/12 text-[#7C3AED] dark:bg-violet-500/20 dark:text-violet-300',
    activeBg:
      'bg-gradient-to-r from-[#2563EB]/10 via-[#7C3AED]/12 to-[#EC4899]/10 dark:from-[#2563EB]/20 dark:via-[#7C3AED]/22 dark:to-[#EC4899]/18 border-[#7C3AED]/25 dark:border-[#7C3AED]/40',
    activeText: 'text-[#7C3AED] dark:text-violet-200',
    shadow: 'shadow-violet-500/25',
  },
  website: {
    id: 'website',
    label: 'School Website',
    icon: Globe,
    gradient: 'from-[#2563EB] via-[#7C3AED] to-[#F5B942]',
    tint: 'bg-blue-500/12 text-[#2563EB] dark:bg-blue-500/20 dark:text-[#F5B942]',
    activeBg:
      'bg-gradient-to-r from-[#2563EB]/12 via-[#7C3AED]/10 to-[#F5B942]/12 dark:from-[#2563EB]/22 dark:via-[#7C3AED]/20 dark:to-[#F5B942]/16 border-[#F5B942]/35',
    activeText: 'text-[#2563EB] dark:text-[#FDE68A]',
    shadow: 'shadow-blue-500/25',
  },
};

const NAV_LIST: NavItem[] = [
  MODULE_THEMES.dashboard,
  MODULE_THEMES.students,
  MODULE_THEMES.teachers,
  MODULE_THEMES.attendance,
  MODULE_THEMES.fees,
  MODULE_THEMES.exams,
  MODULE_THEMES.notices,
  MODULE_THEMES.transport,
  MODULE_THEMES.holidays,
  MODULE_THEMES.gallery,
  MODULE_THEMES.assistant,
  MODULE_THEMES.website,
];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const {
    activeModule,
    setActiveModule,
    canAccessModule,
    theme,
    toggleTheme,
    resetDemoData,
    userProfile,
    signOut,
    notifications,
    holidays,
    toast,
    clearToast,
    loadingData,
  } = useSchool();

  const ist = useISTClock();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);

  const visibleNav = useMemo(
    () => NAV_LIST.filter((item) => canAccessModule(item.id)),
    [canAccessModule]
  );

  const mobileBarItems = useMemo(() => visibleNav.slice(0, 5), [visibleNav]);
  const currentTheme = MODULE_THEMES[activeModule];
  const isAdminOrPrincipal =
    userProfile?.role === 'admin' || userProfile?.role === 'principal';
  const activeEmergency = useMemo(() => holidays.find((h) => h.isEmergency), [holidays]);

  useEffect(() => {
    if (!isNotifOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsNotifOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isNotifOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setIsResetConfirmOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeModule]);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
    setIsNotifOpen(false);
  };

  const handleNotificationClick = (type: string) => {
    setIsNotifOpen(false);
    if (type === 'holiday' || type === 'emergency') {
      handleSelectModule('holidays');
    } else if (type === 'bus_arrival' || type === 'bus_delay') {
      handleSelectModule('transport');
    } else {
      handleSelectModule('notices');
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetDemoData();
      setIsResetConfirmOpen(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-dvh vp-canvas-bg text-slate-900 dark:text-slate-100 flex overflow-x-clip">
      {/* Desktop Colorful Glass Sidebar (independently scrollable) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-dvh lg:max-h-dvh lg:overflow-hidden vp-glass border-r border-slate-200/70 dark:border-slate-800/80 px-4 py-5">
        <button
          type="button"
          onClick={() => handleSelectModule('dashboard')}
          className="flex items-center gap-3 px-2 mb-6 shrink-0 text-left rounded-2xl focus-visible:outline-2 focus-visible:outline-[#7C3AED] cursor-pointer group"
        >
          <div className="shrink-0 group-hover:scale-105 transition-transform duration-200 drop-shadow-sm">
            <VidyaCrestLogo size={42} />
          </div>
          <div className="min-w-0">
            <span className="block font-display font-extrabold text-lg tracking-tight vp-gradient-text whitespace-nowrap">
              Vidya Prime
            </span>
            <span className="block text-[11px] font-semibold text-slate-500 dark:text-[#F5B942]/90 whitespace-nowrap capitalize">
              {userProfile?.role || 'Campus'} Portal
            </span>
          </div>
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex flex-col gap-1.5 flex-1 min-h-0 vp-scroll pr-1"
        >
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectModule(item.id)}
                className={`flex items-center gap-3 px-2.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-150 whitespace-nowrap text-left border shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7C3AED] ${
                  isActive
                    ? `${item.activeBg} ${item.activeText} font-semibold shadow-sm`
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-xl grid place-items-center shrink-0 transition-all duration-150 ${
                    isActive
                      ? `bg-gradient-to-br ${item.gradient} text-white shadow-md ${item.shadow}`
                      : item.tint
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-3.5 mt-3.5 border-t border-slate-200/70 dark:border-slate-800/80 space-y-1 shrink-0">
          {isAdminOrPrincipal && (
            <>
              <button
                type="button"
                onClick={() => setIsRoleModalOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#7C3AED] dark:text-violet-300 hover:bg-violet-500/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span>Roles &amp; Parent Access</span>
              </button>
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Reset school data</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Emergency School Closure Global Banner */}
        {activeEmergency && (
          <div className="bg-gradient-to-r from-rose-600 via-[#EC4899] to-orange-500 text-white px-3.5 sm:px-6 lg:px-8 py-2.5 text-xs font-medium flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 shadow-md">
            <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 text-[#FDE68A]" />
              <span className="leading-snug break-words">
                <strong>Emergency Closure ({activeEmergency.date}):</strong> {activeEmergency.title} —{' '}
                {activeEmergency.reason}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleSelectModule('holidays')}
              className="px-3.5 py-1.5 min-h-[34px] rounded-xl bg-white/20 hover:bg-white/30 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Details
            </button>
          </div>
        )}

        {/* Top Glass Header */}
        <header
          className="sticky top-0 z-30 shrink-0 vp-glass border-b border-slate-200/70 dark:border-slate-800/80 px-3 sm:px-6 lg:px-8 min-h-16 flex items-center justify-between gap-2 sm:gap-3"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 grid place-items-center shrink-0 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 text-sm min-w-0">
              <span
                className={`w-8 h-8 rounded-xl bg-gradient-to-br ${currentTheme.gradient} text-white grid place-items-center shrink-0 shadow-md ${currentTheme.shadow}`}
              >
                <currentTheme.icon className="w-4 h-4" />
              </span>
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                Vidya Prime
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
              <span className="font-display font-bold text-slate-900 dark:text-white truncate">
                {currentTheme.label}
              </span>
              {loadingData && (
                <span className="text-xs text-[#7C3AED] dark:text-[#F5B942] font-semibold hidden md:inline">
                  Syncing...
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0" ref={notifContainerRef}>
            {/* Live IST Clock */}
            <div
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white/75 dark:bg-[#0B1020]/60 text-xs font-mono-num font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
              title={`${ist.fullDateLabel} (${ist.timeLabel})`}
            >
              <Clock className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#F5B942] shrink-0" />
              <span>{ist.timeLabel}</span>
            </div>

            {/* Live Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsNotifOpen((o) => !o)}
                className="relative w-10 h-10 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-[#0B1020]/65 text-slate-700 dark:text-slate-200 grid place-items-center hover:border-[#EC4899]/50 transition-colors cursor-pointer"
                aria-label="Campus notifications"
                aria-expanded={isNotifOpen}
              >
                <BellRing className="w-4 h-4 text-[#FB7185]" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-br from-[#EC4899] to-rose-600 text-white text-[10px] font-bold grid place-items-center shadow-xs">
                    {Math.min(9, notifications.length)}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="fixed sm:absolute right-3 sm:right-0 top-[4.5rem] sm:top-12 w-[calc(100vw-1.5rem)] sm:w-80 max-w-sm max-h-[calc(100dvh-6rem)] flex flex-col vp-modal p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      Live Alerts ({notifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsNotifOpen(false)}
                      aria-label="Close notifications"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="max-h-72 vp-scroll divide-y divide-slate-100 dark:divide-slate-800/80 pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 py-6 text-center">No alerts yet.</p>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleNotificationClick(n.type)}
                          className="w-full text-left py-2.5 px-2 rounded-xl hover:bg-violet-500/8 transition-colors space-y-0.5 text-xs cursor-pointer"
                        >
                          <div className="font-semibold text-slate-900 dark:text-white">{n.title}</div>
                          <p className="text-slate-600 dark:text-slate-300 leading-snug">{n.message}</p>
                          <div className="text-[11px] text-slate-400">{n.createdBy}</div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2.5 sm:px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white/90 dark:bg-[#0B1020]/65 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#7C3AED]/45 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#F5B942]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#7C3AED]" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <div
              className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899] ring-2 ring-[#F5B942]/60 text-white font-display font-bold text-sm grid place-items-center shrink-0 shadow-md shadow-violet-500/25"
              title={`${userProfile?.displayName || 'User'} (${userProfile?.role || ''})`}
            >
              {(userProfile?.displayName?.[0] || 'V').toUpperCase()}
            </div>
          </div>
        </header>

        {/* Styled Toast Feedback Banner */}
        {toast && (
          <div className="fixed top-20 right-4 left-4 sm:left-auto sm:max-w-md z-50 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              className={`pointer-events-auto rounded-[18px] px-4 py-3.5 text-xs font-semibold flex items-center justify-between gap-3 border shadow-xl backdrop-blur-xl ${
                toast.type === 'error'
                  ? 'bg-rose-50/95 dark:bg-[#2A1320]/95 border-rose-400/50 text-rose-800 dark:text-rose-200'
                  : toast.type === 'success'
                  ? 'bg-emerald-50/95 dark:bg-[#0D2520]/95 border-emerald-400/50 text-emerald-800 dark:text-emerald-200'
                  : 'bg-white/95 dark:bg-[#151B2E]/95 border-[#7C3AED]/40 text-slate-800 dark:text-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-7 h-7 rounded-xl grid place-items-center shrink-0 text-white ${
                    toast.type === 'error'
                      ? 'bg-gradient-to-br from-rose-500 to-orange-500'
                      : toast.type === 'success'
                      ? 'bg-gradient-to-br from-emerald-500 to-green-600'
                      : 'bg-gradient-to-br from-[#2563EB] to-[#7C3AED]'
                  }`}
                >
                  {toast.type === 'error' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : toast.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                </span>
                <span className="break-words leading-snug">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={clearToast}
                aria-label="Dismiss notification"
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 lg:pb-10 min-w-0">
          <motion.div
            key={activeModule}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Slide-Over Drawer for All Modules */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#0B1020]/65 backdrop-blur-xs flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          <div
            className="w-[304px] max-w-[85vw] h-dvh max-h-dvh overflow-hidden bg-white dark:bg-[#151B2E] border-r border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col shadow-2xl"
            style={{
              paddingTop: 'max(1rem, env(safe-area-inset-top, 0px))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
              paddingLeft: 'max(1rem, env(safe-area-inset-left, 0px))',
            }}
          >
            <div className="flex items-center justify-between mb-5 shrink-0">
              <div className="flex items-center gap-2.5">
                <VidyaCrestLogo size={38} />
                <div>
                  <span className="font-display font-extrabold text-base vp-gradient-text block">
                    Vidya Prime
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-[#F5B942]/90 capitalize">
                    {userProfile?.role} · {ist.timeLabel}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5 flex-1 min-h-0 vp-scroll pr-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectModule(item.id)}
                    className={`flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-2xl text-sm font-medium border text-left transition-all shrink-0 cursor-pointer ${
                      isActive
                        ? `${item.activeBg} ${item.activeText} font-semibold shadow-sm`
                        : 'border-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl grid place-items-center shrink-0 ${
                        isActive ? `bg-gradient-to-br ${item.gradient} text-white shadow-sm` : item.tint
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800 space-y-1 shrink-0">
              {isAdminOrPrincipal && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsRoleModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#7C3AED] dark:text-violet-300 hover:bg-violet-500/10 cursor-pointer"
                  >
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>Roles &amp; Parent Access</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsResetConfirmOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Reset school data</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => void signOut()}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 vp-glass border-t border-slate-200/80 dark:border-slate-800/80 px-1.5 py-1.5 grid grid-cols-5 gap-1"
        style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom, 0px))' }}
      >
        {mobileBarItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleSelectModule(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-0 min-h-[48px] px-1 py-1 rounded-2xl text-[10px] sm:text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? `${item.activeBg} ${item.activeText} font-semibold`
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-lg grid place-items-center ${
                  isActive ? `bg-gradient-to-br ${item.gradient} text-white shadow-xs` : ''
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
              </span>
              <span className="truncate max-w-full">
                {item.id === 'dashboard' ? 'Home' : item.id === 'exams' ? 'Exams' : item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>

      {isRoleModalOpen && <RoleAccessModal onClose={() => setIsRoleModalOpen(false)} />}

      {/* Reset School Data In-App Confirmation Modal */}
      {isResetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => !resetting && setIsResetConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="vp-modal max-w-md w-full max-h-[90dvh] vp-scroll p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FB7185] to-rose-600 text-white grid place-items-center shrink-0 shadow-md shadow-rose-500/25">
                  <RotateCcw className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Reset school data?
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Restores default sample school records
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={resetting}
                onClick={() => setIsResetConfirmOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Close confirmation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              All current student entries, attendance updates, fee receipts, notices, bus edits, holidays, homework, and gallery items in Firestore will be replaced with the initial Vidya Prime sample dataset. User roles remain preserved.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={resetting}
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={() => void handleConfirmReset()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB7185] to-rose-600 vp-btn-lift disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {resetting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm reset</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
