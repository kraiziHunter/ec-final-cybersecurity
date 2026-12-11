import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <div className="mt-4 font-mono text-xs uppercase tracking-widest text-[#EF4444]">
        ACCESS DENIED // 404
      </div>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-[#F3F4F6]">
        Маршрут не найден
      </h1>
      <p className="mt-2 text-sm text-[#9CA3AF]">
        Запрашиваемая страница не существует или была перемещена.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-[#10B981] px-5 py-2.5 text-xs font-semibold text-[#0B0F17] hover:bg-[#059669]"
      >
        Вернуться на главную
      </Link>
    </div>
  );
}
