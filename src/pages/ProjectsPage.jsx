import { useState } from 'react';
import { Trophy } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import { CTF_ACHIEVEMENTS, STUDENT_PROJECTS } from '../data/projects';

const CATEGORIES = ['Все', 'Веб-безопасность', 'Сети', 'Криптография', 'CTF'];

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState('Все');

  const filteredProjects =
    selectedCategory === 'Все'
      ? STUDENT_PROJECTS
      : STUDENT_PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      {/* Заголовок и фильтр проектов */}
      <section className="space-y-6">
        <div>
          <span className="rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
            Практика и портфолио
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111827] sm:text-4xl">
            Проекты студентов и CTF-достижения
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#4B5563]">
            Отфильтруйте проекты по направлению, чтобы увидеть, какие инструменты создают наши
            студенты во время учёбы.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563] hover:bg-[#EDF1F5] hover:text-[#111827]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* Бонус: Страница CTF-соревнований и достижений студентов */}
      <section className="rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-[#0F766E]">
          <Trophy className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Бонусный раздел · CTF</span>
        </div>
        <h2 className="mt-1.5 font-display text-2xl font-bold text-[#111827]">
          CTF-соревнования и достижения студентов
        </h2>
        <p className="mt-1 text-sm text-[#4B5563]">
          Сборная колледжа регулярно участвует в турнирах формата Jeopardy и Attack-Defense.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {CTF_ACHIEVEMENTS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E2E6EC] bg-[#F6F7F9] p-5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 font-semibold text-[#0F766E]">
                  {item.place}
                </span>
                <span className="font-mono text-[#4B5563]">{item.date}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-[#111827]">{item.event}</h3>
              <div className="mt-1 text-xs font-medium text-[#1E3A5F]">
                Команда: {item.team} · {item.category}
              </div>
              <p className="mt-2 text-sm text-[#4B5563]">{item.note}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
