import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  IdCard,
  KeyRound,
  Loader2,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SchoolHeroIllustration, VidyaCrestLogo } from './BrandAssets';

type LoginTab = 'google' | 'student';

export function AuthGate({ onBackHome }: { onBackHome?: () => void }) {
  const { signInWithGoogle, signInWithStudentId, theme, toggleTheme } = useSchool();
  const [tab, setTab] = useState<LoginTab>('google');
  const [studentCode, setStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentCode.trim() || !password) {
      setErrorMsg('Please enter both your Student ID (e.g. VP-STU-101) and password.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithStudentId(studentCode.trim(), password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Email/Password sign-in is not yet enabled in Firebase Console. Ask your Admin to enable Authentication > Sign-in method > Email/Password.'
        );
      } else {
        setErrorMsg('Invalid Student ID or password. Contact your school office if you need a reset.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-dvh vp-login-bg overflow-x-clip flex flex-col justify-center items-center p-4 sm:p-6"
      style={{
        paddingTop: 'max(4.5rem, calc(env(safe-area-inset-top, 0px) + 3.75rem))',
        paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      {/* Floating Decorative Shapes (compositor-only transforms) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="vp-float-slow absolute -left-20 top-16 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="vp-float-alt absolute -right-16 top-1/4 w-80 h-80 rounded-full bg-[#F5B942]/18 blur-3xl" />
        <div className="vp-float-slow absolute left-1/4 -bottom-24 w-96 h-96 rounded-full bg-[#EC4899]/22 blur-3xl" />
        <div className="vp-float-alt hidden md:block absolute top-24 left-[14%] w-12 h-12 rounded-2xl border border-white/25 bg-white/10 rotate-12" />
        <div className="vp-float-slow hidden md:block absolute bottom-20 right-[12%] w-16 h-16 rounded-full border border-[#F5B942]/40 bg-[#F5B942]/12" />
        <div className="vp-float-alt hidden lg:block absolute top-[55%] left-[6%] w-8 h-8 rounded-lg bg-white/15 -rotate-12" />
        <div className="vp-float-slow hidden lg:block absolute top-28 right-[22%] w-6 h-6 rounded-full bg-white/25" />
      </div>

      {/* Top Navigation Controls */}
      {onBackHome && (
        <div
          className="absolute left-4 sm:left-6 z-20"
          style={{ top: 'max(1rem, env(safe-area-inset-top, 0px))' }}
        >
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-white/25 bg-white/15 backdrop-blur-md hover:bg-white/25 text-xs font-semibold text-white shadow-lg transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>
      )}

      {/* Theme Toggle */}
      <div
        className="absolute right-4 sm:right-6 z-20"
        style={{ top: 'max(1rem, env(safe-area-inset-top, 0px))' }}
      >
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-white/25 bg-white/15 backdrop-blur-md hover:bg-white/25 text-xs font-semibold text-white shadow-lg transition-all cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-[#F5B942]" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-white" />
              <span>Dark</span>
            </>
          )}
        </button>
      </div>

      {/* Main Split Glass Card */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-[24px] overflow-hidden shadow-2xl shadow-black/30 border border-white/25">
        {/* Left Panel: Crest Logo + School Vector Illustration */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#2563EB]/92 via-[#7C3AED]/92 to-[#EC4899]/88 dark:from-[#0B1020]/90 dark:via-[#1E2150]/90 dark:to-[#4A1745]/90 backdrop-blur-xl text-white p-7 sm:p-9 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute -right-14 -top-14 w-48 h-48 rounded-full bg-white/12" />
          <div className="pointer-events-none absolute -left-10 -bottom-10 w-40 h-40 rounded-full bg-[#F5B942]/18" />

          <div className="relative space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="shrink-0 drop-shadow-lg">
                <VidyaCrestLogo size={54} />
              </div>
              <div>
                <h1 className="font-display font-extrabold text-2xl tracking-tight text-white">
                  Vidya Prime
                </h1>
                <p className="text-xs font-medium text-[#FDE68A] tracking-wide">
                  Academic Excellence · Smart School ERP
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-[26px] font-bold leading-snug text-balance text-white">
                One connected campus for staff, parents &amp; students
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-md">
                Attendance, fees, exams, live bus GPS tracking, holiday alerts, AI galleries, and Marathi · Hindi · English assistance.
              </p>
            </div>

            {/* Vector School Illustration */}
            <div className="pt-2">
              <SchoolHeroIllustration className="w-full max-w-[400px] mx-auto drop-shadow-md" />
            </div>
          </div>

          <div className="relative pt-5 mt-5 border-t border-white/20 space-y-2.5 text-xs text-white/90">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-white/15 grid place-items-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FDE68A]" />
              </span>
              <span>Protected role portals for Admin, Principal, Teachers, Parents &amp; Students</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-white/15 grid place-items-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
              </span>
              <span>Multilingual AI School Assistant (मराठी · हिन्दी · English)</span>
            </div>
          </div>
        </div>

        {/* Right Panel: Glassmorphism Sign-In Card */}
        <div className="lg:col-span-6 p-7 sm:p-9 lg:p-11 bg-white/95 dark:bg-[#151B2E]/95 backdrop-blur-2xl flex flex-col justify-center">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7C3AED] dark:text-[#F5B942] mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Campus Portal Access</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Welcome back
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Sign in with Google for Staff &amp; Parents, or use your Student ID.
            </p>
          </div>

          {/* Login Method Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#F6F7FB] dark:bg-[#0B1020]/70 rounded-2xl border border-slate-200/80 dark:border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('google');
                setErrorMsg('');
              }}
              className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                tab === 'google'
                  ? 'vp-btn-primary shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Staff &amp; Parent
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('student');
                setErrorMsg('');
              }}
              className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                tab === 'student'
                  ? 'bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Student ID
            </button>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {tab === 'google' ? (
            <div className="space-y-5">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[48px] py-3 px-5 rounded-xl vp-btn-primary disabled:opacity-60 text-sm font-semibold flex items-center justify-center gap-2.5 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <span>Continue with Google</span>
                )}
              </button>

              <div className="p-5 rounded-[18px] bg-[#F6F7FB] dark:bg-[#0B1020]/65 border border-slate-200/80 dark:border-slate-800/90 text-xs text-slate-600 dark:text-slate-300 space-y-2.5">
                <div className="font-display font-bold text-slate-900 dark:text-white text-xs">
                  Role Permissions Overview
                </div>
                <p className="leading-relaxed">
                  <strong className="text-[#2563EB] dark:text-blue-400">Admin &amp; Principal:</strong> Full school management, holidays, buses, gallery permissions &amp; child linking.
                </p>
                <p className="leading-relaxed">
                  <strong className="text-[#7C3AED] dark:text-violet-400">Teachers:</strong> Attendance, exam marks, homework, notices &amp; AI media uploads.
                </p>
                <p className="leading-relaxed">
                  <strong className="text-[#EC4899] dark:text-pink-400">Parents:</strong> Private access restricted strictly to your authorized children&apos;s records.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Student ID
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 text-[#0EA5E9] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                    placeholder="e.g. VP-STU-101"
                    className="w-full vp-input pl-10 pr-3.5 py-3 text-sm font-mono-num uppercase rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#7C3AED] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter student password"
                    className="w-full vp-input pl-10 pr-3.5 py-3 text-sm rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-gradient-to-r from-[#0EA5E9] via-[#2563EB] to-[#7C3AED] vp-btn-lift disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign in with Student ID</span>
                )}
              </button>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Student ID logins are created by your school Admin or Principal inside the Students directory.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
