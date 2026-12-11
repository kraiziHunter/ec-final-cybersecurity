import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { getTeachers } from '../services/contentService';

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);

  useEffect(() => {
    getTeachers().then(setTeachers);
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          <Users className="h-3.5 w-3.5" />
          МЕНТОРЫ И ЭКСПЕРТЫ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Менторы и эксперты направления
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Практикующие специалисты, кураторы лабораторий и наставники CTF-команд.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {teachers.map((t) => (
          <article key={t.id} className="cyber-card space-y-4 rounded-xl p-5">
            <div className="flex items-start gap-4">
              <div
                style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg font-mono text-lg font-bold"
              >
                {t.initials}
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {t.placeholderName}
                </h2>
                <div className="font-mono text-xs font-medium text-[var(--text-secondary)]">
                  {t.role}
                </div>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{t.competencies}</p>

            <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-color)] pt-3">
              {t.subjects.map((subj) => (
                <span
                  key={subj}
                  className="cyber-soft rounded px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]"
                >
                  {subj}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
