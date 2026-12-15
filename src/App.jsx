import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import CommandPalette from './components/CommandPalette';
import Footer from './components/Footer';
import Header from './components/Header';
import MonochromeBgCanvas from './components/MonochromeBgCanvas';
import HomePage from './pages/HomePage';
import {
  getProgressState,
  recordXpActivity,
  subscribeToProgress,
  updateAnonymousProgress,
} from './services/progressService';
import { getCurrentUser, subscribeToAuth, updateUserProgress } from './services/authService';
import { getGuestSolvedCtfIds, saveGuestSolvedCtfIds } from './services/ctfService';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const CareerPage = lazy(() => import('./pages/CareerPage'));
const CheatsheetsPage = lazy(() => import('./pages/CheatsheetsPage'));
const ContactsPage = lazy(() => import('./pages/ContactsPage'));
const CurriculumPage = lazy(() => import('./pages/CurriculumPage'));
const CyberLabPage = lazy(() => import('./pages/CyberLabPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const TeachersPage = lazy(() => import('./pages/TeachersPage'));

const preloadRoutes = () => {
  import('./pages/LearnPage');
  import('./pages/CheatsheetsPage');
  import('./pages/ProjectsPage');
  import('./pages/AdminPage');
  import('./pages/AuthPage');
  import('./pages/DashboardPage');
  import('./pages/CurriculumPage');
  import('./pages/CareerPage');
  import('./pages/AboutPage');
  import('./pages/NewsPage');
  import('./pages/TeachersPage');
  import('./pages/ContactsPage');
};

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function PageTransition({ children }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="page-transition">
      {children}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [progress, setProgress] = useState(() => getProgressState());
  const [guestCtfSolvedIds, setGuestCtfSolvedIds] = useState(() => getGuestSolvedCtfIds());
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  useEffect(() => {
    const unsubProgress = subscribeToProgress((nextProgress) => {
      setProgress(nextProgress);
    });
    const unsubAuth = subscribeToAuth((nextUser) => {
      setUser(nextUser);
    });
    const timer = setTimeout(preloadRoutes, 500);
    return () => {
      unsubProgress();
      unsubAuth();
      clearTimeout(timer);
    };
  }, []);

  const bookmarks = user ? user.progress?.bookmarks || [] : progress.bookmarks || [];
  const studiedIds = user ? user.progress?.studiedHygieneIds || [] : progress.studiedHygieneIds || [];
  const ctfSolvedIds = user ? user.progress?.ctfSolvedIds || [] : guestCtfSolvedIds;

  const handleToggleBookmark = async (item) => {
    const exists = bookmarks.some((b) => b.id === item.id);
    const nextBookmarks = exists
      ? bookmarks.filter((b) => b.id !== item.id)
      : [item, ...bookmarks];
    if (user) {
      const updated = await updateUserProgress({ bookmarks: nextBookmarks });
      if (updated) setUser(updated);
    } else {
      updateAnonymousProgress({ bookmarks: nextBookmarks });
    }
  };

  const handleToggleStudied = async (tipId) => {
    const exists = studiedIds.includes(tipId);
    const nextIds = exists ? studiedIds.filter((id) => id !== tipId) : [...studiedIds, tipId];
    if (user) {
      const updated = await updateUserProgress({ studiedHygieneIds: nextIds });
      if (updated) setUser(updated);
    } else {
      updateAnonymousProgress({ studiedHygieneIds: nextIds });
    }
    if (!exists) {
      recordXpActivity(10);
    }
  };

  const handlePasswordChecked = async (isStrong) => {
    if (user) {
      const prev = user.progress || {};
      const updated = await updateUserProgress({
        passwordsChecked: (prev.passwordsChecked || 0) + 1,
        strongPasswordsFound: (prev.strongPasswordsFound || 0) + (isStrong ? 1 : 0),
      });
      if (updated) setUser(updated);
    }
    if (isStrong && (progress.strongPasswordsFound || 0) === 0) {
      updateAnonymousProgress({ strongPasswordsFound: 1 });
      recordXpActivity(15);
    }
  };

  const handleCryptoUsed = async () => {
    if (user && !user.progress?.cryptoUsed) {
      const updated = await updateUserProgress({ cryptoUsed: true });
      if (updated) setUser(updated);
    }
    if (!progress.cryptoUsed) {
      updateAnonymousProgress({ cryptoUsed: true });
      recordXpActivity(15);
    }
  };

  const handleQuizCompleted = () => {
    updateAnonymousProgress({
      quizCompletedCount: (progress.quizCompletedCount || 0) + 1,
    });
    recordXpActivity(30);
  };

  const handleCtfSolved = async (challengeId) => {
    if (user) {
      const prevIds = user.progress?.ctfSolvedIds || [];
      if (prevIds.includes(challengeId)) return;
      const nextIds = [...prevIds, challengeId];
      const updated = await updateUserProgress({ ctfSolvedIds: nextIds });
      if (updated) setUser(updated);
      recordXpActivity(35);
    } else {
      setGuestCtfSolvedIds((prev) => {
        if (prev.includes(challengeId)) return prev;
        const nextIds = [...prev, challengeId];
        saveGuestSolvedCtfIds(nextIds);
        recordXpActivity(35);
        return nextIds;
      });
    }
  };

  const handleSolveAllCtf = async (allIds) => {
    if (user) {
      const updated = await updateUserProgress({ ctfSolvedIds: allIds });
      if (updated) setUser(updated);
    } else {
      saveGuestSolvedCtfIds(allIds);
      setGuestCtfSolvedIds(allIds);
    }
    recordXpActivity(50);
  };

  const handleResetAllCtf = async () => {
    if (user) {
      const updated = await updateUserProgress({ ctfSolvedIds: [] });
      if (updated) setUser(updated);
    } else {
      saveGuestSolvedCtfIds([]);
      setGuestCtfSolvedIds([]);
    }
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="theme-transition relative flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <MonochromeBgCanvas />
        <Header progress={progress} user={user} onOpenPalette={() => setPaletteOpen(true)} />
        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

        <main className="relative z-10 flex-1">
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-16 text-center font-mono text-xs text-[var(--text-muted)]">
                [ LOADING MODULE... ]
              </div>
            }
          >
            <PageTransition>
              <Routes>
              <Route path="/" element={<HomePage progress={progress} />} />
              <Route path="/learn" element={<LearnPage progress={progress} />} />
              <Route path="/modules" element={<LearnPage progress={progress} />} />
              <Route path="/cheatsheets" element={<CheatsheetsPage />} />
              <Route
                path="/cyber-lab"
                element={
                  <CyberLabPage
                    studiedIds={studiedIds}
                    onToggleStudied={handleToggleStudied}
                    onPasswordChecked={handlePasswordChecked}
                    onCryptoUsed={handleCryptoUsed}
                    onQuizCompleted={handleQuizCompleted}
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                  />
                }
              />
              <Route
                path="/lab"
                element={
                  <CyberLabPage
                    studiedIds={studiedIds}
                    onToggleStudied={handleToggleStudied}
                    onPasswordChecked={handlePasswordChecked}
                    onCryptoUsed={handleCryptoUsed}
                    onQuizCompleted={handleQuizCompleted}
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                  />
                }
              />
              <Route path="/about" element={<AboutPage />} />
              <Route
                path="/curriculum"
                element={
                  <CurriculumPage
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                  />
                }
              />
              <Route path="/career" element={<CareerPage />} />
              <Route
                path="/projects"
                element={
                  <ProjectsPage
                    user={user}
                    ctfSolvedIds={ctfSolvedIds}
                    onCtfSolved={handleCtfSolved}
                  />
                }
              />
              <Route
                path="/news"
                element={
                  <NewsPage
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                  />
                }
              />
              <Route path="/news/:id" element={<NewsDetailPage />} />
              <Route path="/teachers" element={<TeachersPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/auth" element={<AuthPage user={user} onAuthChange={setUser} />} />
              <Route
                path="/dashboard"
                element={
                  <DashboardPage
                    user={user}
                    onAuthChange={setUser}
                    onToggleBookmark={handleToggleBookmark}
                  />
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminPage
                    user={user}
                    progress={progress}
                    onSolveAllCtf={handleSolveAllCtf}
                    onResetAllCtf={handleResetAllCtf}
                  />
                }
              />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </PageTransition>
          </Suspense>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
