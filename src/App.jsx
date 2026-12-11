import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import AboutPage from './pages/AboutPage';
import AuthPage from './pages/AuthPage';
import CareerPage from './pages/CareerPage';
import ContactsPage from './pages/ContactsPage';
import CurriculumPage from './pages/CurriculumPage';
import CyberLabPage from './pages/CyberLabPage';
import DashboardPage from './pages/DashboardPage';
import HomePage from './pages/HomePage';
import NewsDetailPage from './pages/NewsDetailPage';
import NewsPage from './pages/NewsPage';
import NotFoundPage from './pages/NotFoundPage';
import ProjectsPage from './pages/ProjectsPage';
import TeachersPage from './pages/TeachersPage';
import { getCurrentUser, updateUserProgress } from './services/authService';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [user, setUser] = useState(() => getCurrentUser());

  const bookmarks = user?.progress?.bookmarks || [];
  const studiedIds = user?.progress?.studiedHygieneIds || [];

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

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="theme-transition flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Header user={user} />

        <main className="flex-1">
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
            <Route
              path="/curriculum"
              element={
                <CurriculumPage
                  bookmarks={bookmarks}
                  onToggleBookmark={user ? handleToggleBookmark : undefined}
                />
              }
            />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/career" element={<CareerPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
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
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
