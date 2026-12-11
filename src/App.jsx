import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';

function HomePlaceholder() {
  return (
    <main style={{ maxWidth: 800, margin: '64px auto', padding: '0 20px' }}>
      <h1>Направление «Кибербезопасность» — Инженерный колледж</h1>
      <p>Базовый каркас проекта (Vite + React + React Router) готов к разработке.</p>
    </main>
  );
}

function NotFoundPlaceholder() {
  return (
    <main style={{ maxWidth: 800, margin: '64px auto', padding: '0 20px' }}>
      <h1>404 — Страница не найдена</h1>
      <Link to="/">На главную</Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePlaceholder />} />
        <Route path="*" element={<NotFoundPlaceholder />} />
      </Routes>
    </BrowserRouter>
  );
}
