import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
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
import { getGuestSolvedCtfIds, saveGuestSolvedCtfIds } from './services/ctfService';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const CareerPage = lazy(() => import('./pages/CareerPage'));
const CheatsheetsPage = lazy(() => import('./pages/CheatsheetsPage'));
const CurriculumPage = lazy(() => import('./pages/CurriculumPage'));
const CyberLabPage = lazy(() => import('./pages/CyberLabPage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));

const preloadRoutes = () => {
  import('./pages/LearnPage');
  import('./pages/CheatsheetsPage');
  import('./pages/ProjectsPage');
  import('./pages/AdminPage');
  import('./pages/CurriculumPage');
  import('./pages/CareerPage');
  import('./pages/AboutPage');
  import('./pages/NewsPage');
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
  const [progress, setProgress] = useState(() => getProgressState());
  const [ctfSolvedIds, setCtfSolvedIds] = useState(() => getGuestSolvedCtfIds());

  useEffect(() => {
    const unsubscribe = subscribeToProgress((nextProgress) => {
      setProgress(nextProgress);
    });
    const timer = setTimeout(preloadRoutes, 500);
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const bookmarks = progress.bookmarks || [];
  const studiedIds = progress.studiedHygieneIds || [];

  const handleToggleBookmark = (item) => {
    const exists = bookmarks.some((b) => b.id === item.id);
    const nextBookmarks = exists
      ? bookmarks.filter((b) => b.id !== item.id)
      : [item, ...bookmarks];
    updateAnonymousProgress({ bookmarks: nextBookmarks });
  };

  const handleToggleStudied = (tipId) => {
    const exists = studiedIds.includes(tipId);
    const nextIds = exists ? studiedIds.filter((id) => id !== tipId) : [...studiedIds, tipId];
    updateAnonymousProgress({ studiedHygieneIds: nextIds });
    if (!exists) {
      recordXpActivity(10);
    }
  };

  const handlePasswordChecked = (isStrong) => {
    if (isStrong && (progress.strongPasswordsFound || 0) === 0) {
      updateAnonymousProgress({ strongPasswordsFound: 1 });
      recordXpActivity(15);
    }
  };

  const handleCryptoUsed = () => {
    if (progress.cryptoUsed) return;
    updateAnonymousProgress({ cryptoUsed: true });
    recordXpActivity(15);
  };

  const handleQuizCompleted = () => {
    updateAnonymousProgress({
      quizCompletedCount: (progress.quizCompletedCount || 0) + 1,
    });
    recordXpActivity(30);
  };

  const handleCtfSolved = (challengeId) => {
    setCtfSolvedIds((prev) => {
      if (prev.includes(challengeId)) return prev;
      const nextIds = [...prev, challengeId];
      saveGuestSolvedCtfIds(nextIds);
      recordXpActivity(35);
      return nextIds;
    });
  };

  const handleSolveAllCtf = (allIds) => {
    saveGuestSolvedCtfIds(allIds);
    setCtfSolvedIds(allIds);
    recordXpActivity(50);
  };

  const handleResetAllCtf = () => {
    saveGuestSolvedCtfIds([]);
    setCtfSolvedIds([]);
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="theme-transition relative flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <MonochromeBgCanvas />
        <Header progress={progress} />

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
                    user={null}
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
              <Route
                path="/admin"
                element={
                  <AdminPage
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
