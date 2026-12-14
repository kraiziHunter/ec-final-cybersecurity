import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import MonochromeBgCanvas from './components/MonochromeBgCanvas';
import HomePage from './pages/HomePage';
import { getCurrentUser, subscribeToAuth, updateUserProgress } from './services/authService';
import { getGuestSolvedCtfIds, saveGuestSolvedCtfIds } from './services/ctfService';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const CareerPage = lazy(() => import('./pages/CareerPage'));
const CurriculumPage = lazy(() => import('./pages/CurriculumPage'));
const CyberLabPage = lazy(() => import('./pages/CyberLabPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));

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
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [guestCtfSolvedIds, setGuestCtfSolvedIds] = useState(() => getGuestSolvedCtfIds());

  useEffect(() => {
    const unsubscribe = subscribeToAuth((nextUser) => {
      setUser(nextUser);
    });
    return () => unsubscribe();
  }, []);

  const bookmarks = user?.progress?.bookmarks || [];
  const studiedIds = user?.progress?.studiedHygieneIds || [];
  const ctfSolvedIds = user ? user.progress?.ctfSolvedIds || [] : guestCtfSolvedIds;

  const handleToggleBookmark = async (item) => {
    if (!user) return;
    const exists = bookmarks.some((b) => b.id === item.id);
    const nextBookmarks = exists
      ? bookmarks.filter((b) => b.id !== item.id)
      : [item, ...bookmarks];
    const updated = await updateUserProgress({ bookmarks: nextBookmarks });
    if (updated) setUser(updated);
  };

  const handleToggleStudied = async (tipId) => {
    if (!user) return;
    const exists = studiedIds.includes(tipId);
    const nextIds = exists ? studiedIds.filter((id) => id !== tipId) : [...studiedIds, tipId];
    const updated = await updateUserProgress({ studiedHygieneIds: nextIds });
    if (updated) setUser(updated);
  };

  const handlePasswordChecked = async (isStrong) => {
    if (!user) return;
    const curChecked = user.progress?.passwordsChecked || 0;
    const curStrong = user.progress?.strongPasswordsFound || 0;
    const updated = await updateUserProgress({
      passwordsChecked: curChecked + 1,
      strongPasswordsFound: isStrong ? curStrong + 1 : curStrong,
    });
    if (updated) setUser(updated);
  };

  const handleCryptoUsed = async () => {
    if (!user || user.progress?.cryptoUsed) return;
    const updated = await updateUserProgress({ cryptoUsed: true });
    if (updated) setUser(updated);
  };

  const handleCtfSolved = async (challengeId) => {
    if (user) {
      const current = user.progress?.ctfSolvedIds || [];
      if (current.includes(challengeId)) return;
      const nextIds = [...current, challengeId];
      const updated = await updateUserProgress({ ctfSolvedIds: nextIds });
      if (updated) setUser(updated);
    } else {
      setGuestCtfSolvedIds((prev) => {
        if (prev.includes(challengeId)) return prev;
        const nextIds = [...prev, challengeId];
        saveGuestSolvedCtfIds(nextIds);
        return nextIds;
      });
    }
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="theme-transition relative flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <MonochromeBgCanvas />
        <Header user={user} />

        <main className="relative z-10 flex-1">
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-16 text-center font-mono text-xs text-[var(--text-muted)]">
                [ LOADING MODULE... ]
              </div>
            }
          >
            <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/cyber-lab"
              element={
                <CyberLabPage
                  studiedIds={studiedIds}
                  onToggleStudied={user ? handleToggleStudied : undefined}
                  onPasswordChecked={handlePasswordChecked}
                  onCryptoUsed={handleCryptoUsed}
                />
              }
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/curriculum" element={<CurriculumPage bookmarks={bookmarks} onToggleBookmark={user ? handleToggleBookmark : undefined} />} />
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
                  onToggleBookmark={user ? handleToggleBookmark : undefined}
                />
              }
            />
            <Route path="/news/:id" element={<NewsDetailPage />} />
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
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
