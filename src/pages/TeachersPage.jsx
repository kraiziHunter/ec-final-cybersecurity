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
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[11px] text-[#10B981]">
          <Users className="h-3.5 w-3.5" />
          ПРЕПОДАВАТЕЛИ И МЕНТОРЫ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
          Преподавательский состав направления
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Практикующие специалисты, кураторы лабораторий и наставники CTF-команд колледжа.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {teachers.map((t) => (
          <article key={t.id} className="cyber-card rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 font-mono text-lg font-bold text-[#10B981]">
                {t.initials}
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
                  {t.placeholderName}
                </h2>
                <div className="font-mono text-xs text-[#06B6D4]">{t.role}</div>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#9CA3AF]">{t.competencies}</p>

            <div className="flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
              {t.subjects.map((subj) => (
                <span
                  key={subj}
                  className="rounded border border-white/10 bg-[#0B0F17] px-2.5 py-1 font-mono text-[11px] text-[#F3F4F6]"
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
