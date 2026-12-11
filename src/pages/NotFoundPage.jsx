import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="cyber-soft flex h-12 w-12 items-center justify-center rounded-lg text-[var(--text-primary)]">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <div className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
        ACCESS DENIED // 404
      </div>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--text-primary)]">
        Маршрут не найден
      </h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Запрашиваемая страница не существует или была перемещена.
      </p>
      <Link
        to="/"
        className="btn-primary mt-6 rounded-lg px-5 py-2.5 text-xs font-semibold"
      >
        Вернуться на главную
      </Link>
    </div>
  );
}
