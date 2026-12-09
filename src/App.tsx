import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { LogOut } from 'lucide-react';
import {
  createEmptyReport,
  FormType,
  ReportRecord,
} from './types/report';
import {
  deleteReportFromFirestore,
  fetchReportsFromFirestore,
  logoutGoogle,
  saveReportToFirestore,
  signInWithGoogle,
  subscribeAuth,
} from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView } from './components/DashboardView';
import { ReportFormEditor } from './components/ReportFormEditor';
import { ReportPreviewView } from './components/ReportPreviewView';

const LOCAL_STORAGE_KEY = 'as_one_stop_advance_secure_reports_v1';

function loadLocalReports(): ReportRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalReports(list: ReportRecord[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

type ViewMode = 'dashboard' | 'records' | 'editor' | 'preview';

function AppShell() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [reports, setReports] = useState<ReportRecord[]>(() =>
    loadLocalReports()
  );
  const [isLoadingReports, setIsLoadingReports] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [activeReport, setActiveReport] = useState<ReportRecord>(() =>
    createEmptyReport('advance_secure_installation')
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const onNavDashboard = () => setViewMode('dashboard');
    window.addEventListener('navigate-dashboard', onNavDashboard);
    return () => window.removeEventListener('navigate-dashboard', onNavDashboard);
  }, []);

  useEffect(() => {
    const unsub = subscribeAuth((firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setReports(loadLocalReports());
      return;
    }

    let cancelled = false;
    const loadCloud = async () => {
      setIsLoadingReports(true);
      try {
        const cloudItems = await fetchReportsFromFirestore(user);
        if (cancelled) return;
        const localItems = loadLocalReports();
        const cloudIds = new Set(cloudItems.map((c) => c.id));
        const unsyncedLocals = localItems.filter(
          (l) => l.syncState !== 'cloud' && !cloudIds.has(l.id)
        );
        const merged = [...cloudItems, ...unsyncedLocals];
        setReports(merged);
      } catch (err) {
        if (!cancelled) {
          setAuthError(
            err instanceof Error ? err.message : 'Failed to load cloud reports.'
          );
        }
      } finally {
        if (!cancelled) setIsLoadingReports(false);
      }
    };
    loadCloud();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled';
      setAuthError(msg);
    }
  };

  const handleSignOut = async () => {
    await logoutGoogle();
    setReports(loadLocalReports());
  };

  const handleSelectForm = (formType: FormType) => {
    const empty = createEmptyReport(formType);
    if (user) {
      empty.ownerId = user.uid;
      empty.ownerEmail = user.email || '';
    }
    setActiveReport(empty);
    setSaveFeedback(null);
    setViewMode('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditReport = (report: ReportRecord) => {
    setActiveReport({ ...report });
    setSaveFeedback(null);
    setViewMode('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviewReport = (report: ReportRecord) => {
    setActiveReport({ ...report });
    setViewMode('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const upsertLocalList = (saved: ReportRecord) => {
    setReports((prev) => {
      const idx = prev.findIndex((item) => item.id === saved.id);
      const next =
        idx >= 0
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
      const localsOnly = next.filter((item) => item.syncState !== 'cloud');
      saveLocalReports(localsOnly);
      return next;
    });
  };

  const handleSaveReport = async (
    reportToSave: ReportRecord,
    markSubmitted = true
  ) => {
    setIsSaving(true);
    setSaveFeedback(null);
    setAuthError(null);
    const prepared: ReportRecord = {
      ...reportToSave,
      status: markSubmitted ? 'submitted' : reportToSave.status,
      updatedAtIso: new Date().toISOString(),
    };

    try {
      if (user) {
        const savedCloud = await saveReportToFirestore(prepared, user);
        setActiveReport(savedCloud);
        upsertLocalList(savedCloud);
        setSaveFeedback(
          `Report ${savedCloud.reportNo || savedCloud.id} saved to Cloud Database.`
        );
      } else {
        const savedLocal: ReportRecord = {
          ...prepared,
          syncState: 'local',
        };
        setActiveReport(savedLocal);
        upsertLocalList(savedLocal);
        setSaveFeedback(
          `Report ${savedLocal.reportNo || savedLocal.id} saved on this device. Sign in with Google on the Dashboard to sync to Cloud.`
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to save report to cloud.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSyncLocalToCloud = async () => {
    if (!user) return;
    setIsSyncingCloud(true);
    try {
      const unsynced = reports.filter((r) => r.syncState !== 'cloud');
      for (const item of unsynced) {
        const synced = await saveReportToFirestore(
          { ...item, ownerId: user.uid, ownerEmail: user.email || '' },
          user
        );
        upsertLocalList(synced);
      }
      saveLocalReports([]);
      const refreshed = await fetchReportsFromFirestore(user);
      setReports(refreshed);
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleDeleteReport = async (target: ReportRecord) => {
    if (user && target.syncState === 'cloud') {
      await deleteReportFromFirestore(target.id);
    }
    setReports((prev) => {
      const next = prev.filter((r) => r.id !== target.id);
      saveLocalReports(next.filter((r) => r.syncState !== 'cloud'));
      return next;
    });
  };

  const goToDashboard = () => {
    setViewMode('dashboard');
    setSaveFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (viewMode === 'preview') {
    return (
      <ReportPreviewView
        report={activeReport}
        onBackToEdit={() => setViewMode('editor')}
        onBackToDashboard={goToDashboard}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={goToDashboard}
            className="text-base sm:text-lg font-bold tracking-tight text-[#1f4e79] whitespace-nowrap shrink-0 text-left"
          >
            Field Report Portal
          </button>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'dashboard'
                  ? 'text-blue-700 font-semibold'
                  : 'hover:text-slate-900'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => setViewMode('records')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'records'
                  ? 'text-blue-700 font-semibold'
                  : 'hover:text-slate-900'
              }`}
            >
              Records Sheet
            </button>
            <button
              type="button"
              onClick={() => handleSelectForm('advance_secure_installation')}
              className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors"
            >
              Adv Secure Install
            </button>
            <button
              type="button"
              onClick={() => handleSelectForm('as_one_stop_service')}
              className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors"
            >
              AS One Stop Service
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs font-medium text-slate-600 max-w-[160px] truncate">
                  {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {authError && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-4">
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-sm px-4 py-3 rounded-xl flex items-center justify-between gap-3">
            <span>Sign-in note: {authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {viewMode === 'editor' ? (
          <ReportFormEditor
            report={activeReport}
            isSaving={isSaving}
            saveFeedback={saveFeedback}
            onChange={setActiveReport}
            onSave={handleSaveReport}
            onPreview={handlePreviewReport}
            onBackToDashboard={goToDashboard}
          />
        ) : (
          <DashboardView
            reports={reports}
            isLoading={isLoadingReports}
            user={user}
            activeSection={viewMode === 'records' ? 'records' : 'dashboard'}
            onSelectForm={handleSelectForm}
            onEditReport={handleEditReport}
            onPreviewReport={handlePreviewReport}
            onDeleteReport={handleDeleteReport}
            onSignIn={handleSignIn}
            onSyncLocalToCloud={handleSyncLocalToCloud}
            isSyncingCloud={isSyncingCloud}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Advance Secure Sdn Bhd (989413-V) · AS One Stop Supply Sdn Bhd
            (1401004-V)
          </span>
          <span>Installation &amp; Service Report Management System</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
