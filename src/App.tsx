/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { ModuleLoadingSkeleton, VidyaCrestLogo } from './components/BrandAssets';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LayoutShell } from './components/LayoutShell';
import { PublicHomePage } from './components/PublicHomePage';
import { SchoolProvider, useSchool } from './context/SchoolContext';

const AssistantView = lazy(() =>
  import('./components/AssistantView').then((m) => ({ default: m.AssistantView }))
);
const AttendanceView = lazy(() =>
  import('./components/AttendanceView').then((m) => ({ default: m.AttendanceView }))
);
const ExamsView = lazy(() =>
  import('./components/ExamsView').then((m) => ({ default: m.ExamsView }))
);
const FeesView = lazy(() =>
  import('./components/FeesView').then((m) => ({ default: m.FeesView }))
);
const GalleryView = lazy(() =>
  import('./components/GalleryView').then((m) => ({ default: m.GalleryView }))
);
const HolidaysView = lazy(() =>
  import('./components/HolidaysView').then((m) => ({ default: m.HolidaysView }))
);
const NoticesView = lazy(() =>
  import('./components/NoticesView').then((m) => ({ default: m.NoticesView }))
);
const StudentsView = lazy(() =>
  import('./components/StudentsView').then((m) => ({ default: m.StudentsView }))
);
const TeachersView = lazy(() =>
  import('./components/TeachersView').then((m) => ({ default: m.TeachersView }))
);
const TransportView = lazy(() =>
  import('./components/TransportView').then((m) => ({ default: m.TransportView }))
);
const WebsiteManagerView = lazy(() =>
  import('./components/WebsiteManagerView').then((m) => ({ default: m.WebsiteManagerView }))
);

function ModuleFallback() {
  return <ModuleLoadingSkeleton />;
}

function SchoolWorkspace() {
  const { authReady, firebaseUser, userProfile, activeModule, canAccessModule } = useSchool();
  const [showLogin, setShowLogin] = useState(false);
  const [previewPublicSite, setPreviewPublicSite] = useState(false);

  // Return to public landing screen when signed out unless login was explicitly opened
  useEffect(() => {
    if (firebaseUser && userProfile) {
      setShowLogin(false);
    }
  }, [firebaseUser, userProfile]);

  if (!authReady) {
    return (
      <div className="min-h-dvh vp-canvas-bg flex items-center justify-center p-6">
        <div className="vp-card px-8 py-7 flex flex-col items-center gap-4 text-center">
          <VidyaCrestLogo size={54} />
          <div className="space-y-1">
            <div className="font-display text-lg font-bold vp-gradient-text">Vidya Prime</div>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7C3AED]" />
              <span>Preparing campus workspace...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !userProfile) {
    if (showLogin) {
      return <AuthGate onBackHome={() => setShowLogin(false)} />;
    }
    return <PublicHomePage onOpenLogin={() => setShowLogin(true)} />;
  }

  if (previewPublicSite) {
    return (
      <PublicHomePage
        previewMode
        onOpenLogin={() => setPreviewPublicSite(false)}
        onExitPreview={() => setPreviewPublicSite(false)}
      />
    );
  }

  return (
    <LayoutShell>
      <Suspense fallback={<ModuleFallback />}>
        {activeModule === 'dashboard' && <DashboardView />}
        {activeModule === 'students' && canAccessModule('students') && <StudentsView />}
        {activeModule === 'teachers' && canAccessModule('teachers') && <TeachersView />}
        {activeModule === 'attendance' && canAccessModule('attendance') && <AttendanceView />}
        {activeModule === 'fees' && canAccessModule('fees') && <FeesView />}
        {activeModule === 'exams' && canAccessModule('exams') && <ExamsView />}
        {activeModule === 'notices' && canAccessModule('notices') && <NoticesView />}
        {activeModule === 'transport' && canAccessModule('transport') && <TransportView />}
        {activeModule === 'holidays' && canAccessModule('holidays') && <HolidaysView />}
        {activeModule === 'gallery' && canAccessModule('gallery') && <GalleryView />}
        {activeModule === 'assistant' && canAccessModule('assistant') && <AssistantView />}
        {activeModule === 'website' && canAccessModule('website') && (
          <WebsiteManagerView onPreviewPublicSite={() => setPreviewPublicSite(true)} />
        )}
      </Suspense>
    </LayoutShell>
  );
}

export default function App() {
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <ErrorBoundary>
      {gmpQuotaExceeded && (
        <div
          role="alert"
          className="sticky top-0 z-50 bg-amber-600 text-white px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-3 shadow-md"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Google Maps Platform quota or key restriction notice: Live map tiles may be temporarily limited.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setGmpQuotaExceeded(false)}
            className="p-1 rounded hover:bg-white/20 cursor-pointer"
            aria-label="Dismiss map warning"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <SchoolProvider>
        <SchoolWorkspace />
      </SchoolProvider>
    </ErrorBoundary>
  );
}
