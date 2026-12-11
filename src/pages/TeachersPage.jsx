import { Briefcase } from 'lucide-react';
import { TEACHERS } from '../data/teachers';

export default function TeachersPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <span className="rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
          Команда кафедры
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111827] sm:text-4xl">
          Преподаватели и наставники
        </h1>
        <p className="mt-2 text-base text-[#4B5563]">
          Занятия ведут действующие инженеры по безопасности, пентестеры и преподаватели-практики.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {TEACHERS.map((teacher) => (
          <article key={teacher.id} className="card-elevated rounded-xl p-6">
            <div className="flex items-start gap-4">
              {/* Заглушка фото с инициалами */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#1E3A5F] font-display text-xl font-bold text-white">
                {teacher.initials}
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-[#111827]">{teacher.name}</h2>
                <div className="text-sm font-medium text-[#0F766E]">{teacher.role}</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4B5563]">
                  <Briefcase className="h-3.5 w-3.5 text-[#1E3A5F]" />
                  <span>{teacher.experience}</span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4B5563]">{teacher.bio}</p>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E2E6EC] pt-3">
              {teacher.subjects.map((subj) => (
                <span
                  key={subj}
                  className="rounded-md bg-[#EDF1F5] px-2.5 py-1 text-xs font-medium text-[#1E3A5F]"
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
