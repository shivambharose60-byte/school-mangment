import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  Bus,
  CalendarDays,
  Camera,
  CheckSquare,
  ClipboardList,
  CreditCard,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { WEEKLY_ATTENDANCE_BASE } from '../data/schoolData';
import { ModuleId } from '../types/school';
import { useISTClock } from '../utils/istTime';
import { EmptyState, VidyaCrestLogo } from './BrandAssets';
import { MODULE_THEMES } from './LayoutShell';

type AttendanceFilter = 'all' | 'Class 10-A' | 'Class 10-B' | 'Class 9-A' | 'Class 8-A';

const FILTER_OPTIONS: { id: AttendanceFilter; label: string }[] = [
  { id: 'all', label: 'All School' },
  { id: 'Class 10-A', label: '10-A' },
  { id: 'Class 10-B', label: '10-B' },
  { id: 'Class 9-A', label: '9-A' },
  { id: 'Class 8-A', label: '8-A' },
];

const BAR_GRADIENTS: Record<string, { bar: string; label: string }> = {
  Mon: {
    bar: 'from-[#2563EB] to-sky-400',
    label: 'text-[#2563EB] dark:text-sky-400',
  },
  Tue: {
    bar: 'from-sky-500 to-emerald-400',
    label: 'text-sky-600 dark:text-sky-300',
  },
  Wed: {
    bar: 'from-emerald-500 to-green-600',
    label: 'text-emerald-600 dark:text-emerald-400',
  },
  Thu: {
    bar: 'from-amber-400 to-amber-500',
    label: 'text-amber-600 dark:text-[#F5B942]',
  },
  Fri: {
    bar: 'from-[#7C3AED] to-[#EC4899]',
    label: 'text-[#7C3AED] dark:text-pink-400',
  },
  Sat: {
    bar: 'from-indigo-600 to-[#7C3AED]',
    label: 'text-indigo-600 dark:text-violet-300',
  },
};

export function DashboardView() {
  const {
    students,
    metrics,
    notices,
    examScores,
    examSchedule,
    teachers,
    transportRoutes,
    holidays,
    galleryMedia,
    userProfile,
    canAccessModule,
    setActiveModule,
    openNoticeComposer,
  } = useSchool();

  const ist = useISTClock();
  const role = userProfile?.role ?? 'admin';
  const isStaff = role === 'admin' || role === 'principal' || role === 'teacher';
  const todayChartDay = ist.shortWeekday === 'Sun' ? 'Sat' : ist.shortWeekday;

  const [chartFilter, setChartFilter] = useState<AttendanceFilter>('all');
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const liveFilteredAttendance = useMemo(() => {
    const scope =
      chartFilter === 'all' ? students : students.filter((s) => s.className === chartFilter);
    if (scope.length === 0) return 0;
    const present = scope.filter(
      (s) => s.todayAttendance === 'Present' || s.todayAttendance === 'Late'
    ).length;
    return Math.round((present / scope.length) * 100);
  }, [students, chartFilter]);

  const weeklyBars = useMemo(() => {
    return WEEKLY_ATTENDANCE_BASE.map((item) => {
      const value = item.day === todayChartDay ? liveFilteredAttendance : item[chartFilter];
      return {
        day: item.day,
        value,
      };
    });
  }, [chartFilter, todayChartDay, liveFilteredAttendance]);

  const subjectAverages = useMemo(() => {
    if (examScores.length === 0) return [];
    const count = examScores.length;
    const avg = (key: 'mathematics' | 'science' | 'english' | 'socialStudies') =>
      Math.round((examScores.reduce((acc, s) => acc + s[key], 0) / (count * 50)) * 100);

    return [
      {
        subject: 'Mathematics',
        pct: avg('mathematics'),
        gradient: 'from-[#2563EB] to-sky-400',
      },
      {
        subject: 'Science & Tech',
        pct: avg('science'),
        gradient: 'from-emerald-500 to-green-600',
      },
      {
        subject: 'English Lit.',
        pct: avg('english'),
        gradient: 'from-[#7C3AED] to-[#EC4899]',
      },
      {
        subject: 'Social Studies',
        pct: avg('socialStudies'),
        gradient: 'from-amber-400 to-orange-500',
      },
    ];
  }, [examScores]);

  const topPerformers = useMemo(() => {
    return examScores
      .filter((sc) => (isStaff ? sc.className === 'Class 10-A' : true))
      .map((sc) => {
        const total = sc.mathematics + sc.science + sc.english + sc.socialStudies;
        const pct = Math.round((total / 200) * 100);
        return {
          ...sc,
          total,
          pct,
        };
      })
      .sort((a, b) => b.pct - a.pct || a.rollNo - b.rollNo)
      .slice(0, 3);
  }, [examScores, isStaff]);

  const recentNotices = useMemo(() => notices.slice(0, 3), [notices]);

  const donutRadius = 56;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const paidStrokeDashoffset =
    donutCircumference - (metrics.collectionPercent / 100) * donutCircumference;

  const quickModules: {
    id: ModuleId;
    label: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = useMemo(
    () =>
      [
        {
          id: 'students' as ModuleId,
          label: 'Students',
          detail: `${metrics.totalStudents.toLocaleString('en-IN')} enrolled`,
          icon: Users,
        },
        {
          id: 'teachers' as ModuleId,
          label: 'Teachers',
          detail: `${teachers.length} faculty`,
          icon: BookOpen,
        },
        {
          id: 'attendance' as ModuleId,
          label: 'Attendance',
          detail: `${metrics.presentTodayPercent}% present`,
          icon: CheckSquare,
        },
        {
          id: 'fees' as ModuleId,
          label: 'Fees',
          detail: `${metrics.pendingStudentsCount} dues`,
          icon: CreditCard,
        },
        {
          id: 'exams' as ModuleId,
          label: 'Exams',
          detail: `${examSchedule.length} scheduled`,
          icon: ClipboardList,
        },
        {
          id: 'notices' as ModuleId,
          label: 'Notices',
          detail: `${notices.length} active`,
          icon: Bell,
        },
        {
          id: 'transport' as ModuleId,
          label: 'Transport',
          detail: `${transportRoutes.length} routes`,
          icon: Bus,
        },
        {
          id: 'holidays' as ModuleId,
          label: 'Holidays',
          detail: `${holidays.length} listed`,
          icon: CalendarDays,
        },
        {
          id: 'gallery' as ModuleId,
          label: 'AI Gallery',
          detail: `${galleryMedia.length} media`,
          icon: Camera,
        },
        {
          id: 'assistant' as ModuleId,
          label: 'AI Assistant',
          detail: 'EN · HI · MR',
          icon: Bot,
        },
      ].filter((m) => canAccessModule(m.id)),
    [
      metrics.totalStudents,
      metrics.presentTodayPercent,
      metrics.pendingStudentsCount,
      teachers.length,
      examSchedule.length,
      notices.length,
      transportRoutes.length,
      holidays.length,
      galleryMedia.length,
      canAccessModule,
    ]
  );

  const rankAccents = [
    'from-[#F5B942] to-amber-500 text-slate-950 shadow-amber-500/30',
    'from-[#2563EB] to-sky-500 text-white shadow-blue-500/25',
    'from-[#7C3AED] to-[#EC4899] text-white shadow-violet-500/25',
  ];

  return (
    <div className="space-y-6">
      {/* Premium Welcome Banner */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899] p-5 sm:p-7 lg:p-8 text-white shadow-xl shadow-violet-600/20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/15 blur-xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 -bottom-16 w-48 h-48 rounded-full bg-[#F5B942]/25 blur-2xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="hidden sm:block shrink-0 drop-shadow-lg">
              <VidyaCrestLogo size={58} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#FDE68A] tracking-wide mb-1 capitalize">
                {role} Portal · {ist.termLabel}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance">
                {ist.greeting}, {userProfile?.displayName || 'Principal'}
              </h1>
              <p className="text-xs sm:text-sm text-white/85 mt-1.5 tabular-nums">
                {ist.fullDateLabel} · {ist.timeLabel} IST
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full lg:w-auto">
            {canAccessModule('attendance') ? (
              <button
                type="button"
                onClick={() => setActiveModule('attendance')}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#2563EB] hover:bg-[#FDE68A] hover:text-slate-950 text-sm font-bold shadow-lg shadow-black/15 vp-btn-lift whitespace-nowrap cursor-pointer"
              >
                Mark attendance
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveModule('assistant')}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#7C3AED] hover:bg-[#FDE68A] hover:text-slate-950 text-sm font-bold shadow-lg shadow-black/15 vp-btn-lift whitespace-nowrap cursor-pointer"
              >
                Ask AI Assistant
              </button>
            )}
            <button
              type="button"
              onClick={() => (isStaff ? openNoticeComposer() : setActiveModule('notices'))}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border border-white/35 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-sm font-semibold vp-btn-lift whitespace-nowrap cursor-pointer"
            >
              {isStaff ? 'Post notice' : 'View notices'}
            </button>
          </div>
        </div>
      </section>

      {/* 4 Large Premium Stat Cards */}
      <section
        aria-label="Key school metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {/* Total Students: Royal Blue -> Violet */}
        <button
          type="button"
          onClick={() => setActiveModule(canAccessModule('students') ? 'students' : 'exams')}
          className="vp-card vp-card-hover text-left p-5 sm:p-6 cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {isStaff ? 'Total students' : 'Linked students'}
              </span>
              <div className="mt-2 text-3xl sm:text-[34px] font-extrabold font-mono-num tracking-tight text-slate-900 dark:text-white leading-none">
                {metrics.totalStudents.toLocaleString('en-IN')}
              </div>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white grid place-items-center shrink-0 shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6" />
            </span>
          </div>
          <p className="mt-3 text-xs font-medium text-[#2563EB] dark:text-blue-400 tabular-nums">
            {isStaff
              ? `${metrics.newAdmissions} admitted in ${ist.monthName}`
              : 'Authorized profile records'}
          </p>
        </button>

        {/* Present Today: Attendance GREEN */}
        <button
          type="button"
          onClick={() =>
            setActiveModule(canAccessModule('attendance') ? 'attendance' : 'holidays')
          }
          className="vp-card vp-card-hover text-left p-5 sm:p-6 cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Present today
              </span>
              <div className="mt-2 text-3xl sm:text-[34px] font-extrabold font-mono-num tracking-tight text-slate-900 dark:text-white leading-none">
                {metrics.presentTodayPercent}%
              </div>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 text-white grid place-items-center shrink-0 shadow-lg shadow-emerald-500/25 group-hover:scale-105 transition-transform">
              <CheckSquare className="w-6 h-6" />
            </span>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
            {metrics.presentTodayCount.toLocaleString('en-IN')} of{' '}
            {metrics.totalStudents.toLocaleString('en-IN')} students
          </p>
        </button>

        {/* Fees Collected: Fees AMBER */}
        <button
          type="button"
          onClick={() => setActiveModule(canAccessModule('fees') ? 'fees' : 'notices')}
          className="vp-card vp-card-hover text-left p-5 sm:p-6 cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Fees collected
              </span>
              <div className="mt-2 text-3xl sm:text-[34px] font-extrabold font-mono-num tracking-tight text-slate-900 dark:text-white leading-none truncate">
                {canAccessModule('fees') ? metrics.feesCollectedLabel : 'Restricted'}
              </div>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white grid place-items-center shrink-0 shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform">
              <CreditCard className="w-6 h-6" />
            </span>
          </div>
          <p className="mt-3 text-xs font-medium text-amber-700 dark:text-[#F5B942] tabular-nums">
            {canAccessModule('fees')
              ? `${ist.monthName} · ${metrics.collectionPercent}% of total billed`
              : 'Admin & Principal access'}
          </p>
        </button>

        {/* Pending Fees: Pink / Coral */}
        <button
          type="button"
          onClick={() => setActiveModule(canAccessModule('fees') ? 'fees' : 'notices')}
          className="vp-card vp-card-hover text-left p-5 sm:p-6 cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Pending fees
              </span>
              <div className="mt-2 text-3xl sm:text-[34px] font-extrabold font-mono-num tracking-tight text-slate-900 dark:text-white leading-none truncate">
                {canAccessModule('fees') ? metrics.pendingFeesLabel : 'Restricted'}
              </div>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EC4899] to-rose-500 text-white grid place-items-center shrink-0 shadow-lg shadow-pink-500/25 group-hover:scale-105 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </span>
          </div>
          <p className="mt-3 text-xs font-medium text-rose-600 dark:text-pink-400 tabular-nums">
            {canAccessModule('fees')
              ? `${metrics.pendingStudentsCount} ${metrics.pendingStudentsCount === 1 ? 'record' : 'records'} due`
              : 'View notices for updates'}
          </p>
        </button>
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Weekly Attendance Bar Chart */}
        <div className="lg:col-span-2 vp-card p-5 sm:p-6 flex flex-col justify-between min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 sm:mb-6">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Weekly attendance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Daily attendance rate across selected division
              </p>
            </div>
            <div
              role="group"
              aria-label="Filter weekly attendance by class"
              className="inline-flex items-center gap-1 p-1 bg-[#F6F7FB] dark:bg-[#0B1020]/70 border border-slate-200/70 dark:border-slate-800 rounded-xl self-start vp-scroll-x max-w-full"
            >
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setChartFilter(opt.id)}
                  className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    chartFilter === opt.id
                      ? 'vp-btn-primary shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-5 items-end h-56 pt-4 border-b border-slate-200/70 dark:border-slate-800 pb-3">
            {weeklyBars.map((bar) => {
              const palette = BAR_GRADIENTS[bar.day] ?? BAR_GRADIENTS.Mon;
              const isToday = bar.day === todayChartDay;
              const isHovered = hoveredDay === bar.day;
              const barHeight = bar.value <= 0 ? 4 : Math.max(10, Math.min(100, bar.value));
              return (
                <div
                  key={bar.day}
                  onMouseEnter={() => setHoveredDay(bar.day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex flex-col items-center justify-end h-full gap-2 min-w-0"
                >
                  <span
                    className={`text-[11px] sm:text-xs font-mono-num font-bold transition-transform duration-150 ${
                      isHovered ? 'scale-110 ' : ''
                    }${palette.label}`}
                  >
                    {bar.value}%
                  </span>
                  <div className="w-full max-w-[48px] h-40 bg-slate-100/90 dark:bg-[#0B1020]/70 rounded-2xl flex items-end overflow-hidden p-1">
                    <div
                      style={{ height: `${barHeight}%` }}
                      className={`w-full rounded-xl bg-gradient-to-t ${palette.bar} transition-all duration-300 ${
                        isToday ? 'ring-2 ring-[#F5B942]/80 shadow-md ' : ''
                      }${isHovered ? 'brightness-110 shadow-md' : 'opacity-92'}`}
                    />
                  </div>
                  <span
                    className={`text-xs font-semibold truncate ${
                      isToday
                        ? 'text-[#7C3AED] dark:text-[#F5B942]'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {bar.day}
                    {isToday ? ' •' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {ist.shortWeekday === 'Sun'
                ? 'Live Saturday count shown (Sunday holiday)'
                : `Highlighted ${todayChartDay} bar shows live attendance count`}
            </span>
            {canAccessModule('attendance') && (
              <button
                type="button"
                onClick={() => setActiveModule('attendance')}
                className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                <span>Open attendance register</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Fee Collection Donut Card */}
        <div className="vp-card p-5 sm:p-6 flex flex-col justify-between min-w-0">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Fee collection
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {ist.monthYearLabel} live progress
            </p>
          </div>

          <div className="my-5 flex items-center justify-center relative">
            <svg className="w-36 h-36 sm:w-44 sm:h-44 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
              <defs>
                <linearGradient id="feePaidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="55%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
                <linearGradient id="feePendingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5B942" />
                  <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>
              </defs>
              <circle
                cx="70"
                cy="70"
                r={donutRadius}
                fill="none"
                strokeWidth="14"
                stroke="url(#feePendingGrad)"
                strokeOpacity="0.28"
              />
              <circle
                cx="70"
                cy="70"
                r={donutRadius}
                fill="none"
                strokeWidth="14"
                strokeLinecap="round"
                stroke="url(#feePaidGrad)"
                strokeDasharray={donutCircumference}
                strokeDashoffset={paidStrokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono-num text-slate-900 dark:text-white">
                {metrics.collectionPercent}%
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                collected
              </span>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-200/70 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-[#2563EB]" />
                Paid
              </span>
              <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                {metrics.feesCollectedLabel}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#F5B942] to-[#EC4899]" />
                Pending
              </span>
              <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                {metrics.pendingFeesLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule(canAccessModule('fees') ? 'fees' : 'notices')}
              className="mt-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 vp-btn-lift text-slate-950 font-bold text-xs shadow-md shadow-amber-500/25 cursor-pointer"
            >
              {canAccessModule('fees') ? 'Review pending dues' : 'View circulars'}
            </button>
          </div>
        </div>
      </section>

      {/* Quick Module Launch Grid */}
      <section aria-label="School modules">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            const modTheme = MODULE_THEMES[mod.id];
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className="vp-card vp-card-hover p-4 text-left group cursor-pointer"
              >
                <div
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${modTheme.gradient} text-white grid place-items-center mb-3 shadow-md ${modTheme.shadow} group-hover:scale-105 transition-transform duration-150`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                  {mod.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums truncate">
                  {mod.detail}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Insights Row: Subject Performance, Notices, Top Performers */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject Performance */}
        <div className="vp-card p-5 sm:p-6 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Subject performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Unit Test II school average
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('exams')}
              className="text-xs font-semibold text-[#7C3AED] dark:text-violet-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Details
            </button>
          </div>

          <div className="space-y-4">
            {subjectAverages.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No marks yet"
                description="Add scores in Exams & Results to see live subject averages."
                accentClass="from-[#7C3AED] to-purple-600"
              />
            ) : (
              subjectAverages.map((item) => (
                <div key={item.subject} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {item.subject}
                    </span>
                    <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                      {item.pct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#0B1020]/80 overflow-hidden">
                    <div
                      style={{ width: `${item.pct}%` }}
                      className={`h-full rounded-full bg-gradient-to-r ${item.gradient} transition-all duration-300`}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Notices */}
        <div className="vp-card p-5 sm:p-6 min-w-0">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recent notices
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sent to parents and teachers
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('notices')}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
            {recentNotices.length === 0 ? (
              <EmptyState
                icon={Bell}
                title="No notices yet"
                description="Published circulars and alerts will appear here."
                accentClass="from-[#FB7185] to-[#F97316]"
              />
            ) : (
              recentNotices.map((notice) => (
                <button
                  key={notice.id}
                  type="button"
                  onClick={() => setActiveModule('notices')}
                  className="w-full text-left py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-4 hover:bg-rose-500/5 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {notice.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span>{notice.audience}</span>
                      <span aria-hidden="true">·</span>
                      <span>{notice.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-rose-600 dark:text-rose-400">
                        {notice.category}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Top Performers */}
        <div className="vp-card p-5 sm:p-6 min-w-0">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Top performers
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isStaff ? 'Class 10-A · Latest unit test' : 'Latest unit test results'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('exams')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Gradebook
            </button>
          </div>

          <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
            {topPerformers.length === 0 ? (
              <EmptyState
                icon={Award}
                title="No rankings yet"
                description="Student exam rankings appear after scores are entered."
                accentClass="from-[#F5B942] to-amber-500"
              />
            ) : (
              topPerformers.map((student, index) => (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => setActiveModule('exams')}
                  className="w-full text-left py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 hover:bg-violet-500/5 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl bg-gradient-to-br ${
                        rankAccents[index] ?? rankAccents[2]
                      } text-xs font-mono-num font-bold grid place-items-center shrink-0 shadow-md`}
                    >
                      #{index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {student.studentName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        Roll #{student.rollNo} · {student.total}/200 marks
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-num text-sm font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {student.pct}%
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
