import { useEffect, useState } from 'react';
import { BookOpen, UserCheck } from 'lucide-react';
import { COLLEGE_CONFIG } from '../data/collegeConfig';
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
          <UserCheck className="h-3.5 w-3.5" />
          ПРЕПОДАВАТЕЛИ · {COLLEGE_CONFIG.institution}
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Преподавательский состав направления
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Реальные преподаватели и дисциплины по расписанию группы CS-1-25 ({COLLEGE_CONFIG.department}).
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {teachers.map((teacher) => (
          <div key={teacher.id} className="cyber-card space-y-4 p-6">
            <div className="flex items-start gap-4">
              {teacher.photo ? (
                <img
                  src={teacher.photo}
                  alt={teacher.name}
                  loading="lazy"
                  className="h-14 w-14 shrink-0 rounded-md border border-[var(--border-color)] object-cover object-top"
                />
              ) : (
                <div className="cyber-soft flex h-14 w-14 shrink-0 items-center justify-center rounded-md font-mono text-sm font-bold text-[var(--text-primary)]">
                  <UserCheck className="h-5 w-5" />
                </div>
              )}
              <div>
                <div className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                  {teacher.role}
                </div>
                <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
                  {teacher.name}
                </h2>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {teacher.background}
            </p>

            <div className="space-y-1.5 border-t border-[var(--border-color)] pt-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                <BookOpen className="h-3 w-3" />
                <span>Преподаваемые дисциплины</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {teacher.subjects.map((sub) => (
                  <span
                    key={sub}
                    className="cyber-soft rounded px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
