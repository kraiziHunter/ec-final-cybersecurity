import { useState } from 'react';
import { BookOpen, FlaskConical } from 'lucide-react';
import { CURRICULUM_YEARS } from '../data/curriculum';

export default function CurriculumTabs() {
  const [selectedYear, setSelectedYear] = useState(1);

  const activePlan =
    CURRICULUM_YEARS.find((item) => item.year === selectedYear) || CURRICULUM_YEARS[0];

  return (
    <div className="space-y-6">
      {/* Переключатель курсов */}
      <div className="flex flex-wrap gap-2">
        {CURRICULUM_YEARS.map((item) => {
          const active = item.year === selectedYear;
          return (
            <button
              key={item.year}
              type="button"
              onClick={() => setSelectedYear(item.year)}
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                  : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563] hover:bg-[#EDF1F5] hover:text-[#111827]'
              }`}
            >
              {item.year} курс
            </button>
          );
        })}
      </div>

      {/* Описание выбранного года */}
      <div className="rounded-xl border border-[#E2E6EC] bg-[#EDF1F5] p-5">
        <div className="font-display text-lg font-bold text-[#1E3A5F]">{activePlan.title}</div>
        <p className="mt-1 text-sm text-[#4B5563]">{activePlan.subtitle}</p>
      </div>

      {/* Семестры и предметы */}
      <div className="grid gap-6 lg:grid-cols-2">
        {activePlan.semesters.map((semester) => (
          <div key={semester.name} className="card-elevated rounded-xl p-5">
            <div className="flex items-center gap-2 border-b border-[#E2E6EC] pb-3">
              <BookOpen className="h-4 w-4 text-[#0F766E]" />
              <h3 className="font-display text-base font-bold text-[#111827]">{semester.name}</h3>
            </div>

            <div className="mt-4 space-y-3">
              {semester.subjects.map((subj) => (
                <div
                  key={subj.code}
                  className="rounded-lg border border-[#E2E6EC] bg-[#F6F7F9] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#CCFBF1] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
                      {subj.code}
                    </span>
                    <span className="font-mono text-xs text-[#4B5563]">{subj.hours} ч.</span>
                  </div>
                  <div className="mt-1.5 font-semibold text-[#111827]">{subj.name}</div>
                  <div className="mt-1.5 flex items-start gap-1.5 text-xs text-[#4B5563]">
                    <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
                    <span>Практикум: {subj.lab}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
