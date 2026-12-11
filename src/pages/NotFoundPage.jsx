import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <div className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#DC2626]">
        Ошибка 404
      </div>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#111827]">
        Страница не найдена
      </h1>
      <p className="mt-2 text-sm text-[#4B5563]">
        Такого раздела не существует или ссылка устарела. Вернитесь на главную страницу
        направления «Кибербезопасность».
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D625B] transition-colors"
      >
        На главную
      </Link>
    </div>
  );
}
