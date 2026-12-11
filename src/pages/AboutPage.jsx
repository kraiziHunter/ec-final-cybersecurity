import { CheckCircle2, Clock, GraduationCap, Layers } from 'lucide-react';
import CurriculumTabs from '../components/CurriculumTabs';

const COMPETENCIES = [
  'Администрирование и защита серверов Linux и Windows',
  'Анализ сетевого трафика (Wireshark) и настройка VPN / Firewall',
  'Поиск и устранение уязвимостей веб-приложений (OWASP Top 10)',
  'Прикладная криптография, работа с сертификатами и шифрованием',
  'Мониторинг инцидентов информационной безопасности (SOC / SIEM)',
  'Автоматизация задач защиты на Python и Bash',
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      {/* Обзор направления */}
      <section className="space-y-6">
        <div className="max-w-3xl">
          <span className="rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
            О направлении подготовки
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111827] sm:text-4xl">
            Чему учат на направлении «Кибербезопасность»
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
            Студенты осваивают полный цикл защиты информационных систем: от настройки сетей и
            операционных систем на 1 курсе до расследования инцидентов и этичного хакинга на 3 курсе.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card-elevated rounded-xl p-5">
            <Clock className="h-5 w-5 text-[#0F766E]" />
            <div className="mt-3 text-xs text-[#4B5563]">Срок обучения</div>
            <div className="mt-1 font-display text-lg font-bold text-[#111827]">
              2 года 10 мес. / 3 года 10 мес.
            </div>
            <div className="mt-1 text-xs text-[#4B5563]">на базе 11 / 9 класса</div>
          </div>
          <div className="card-elevated rounded-xl p-5">
            <Layers className="h-5 w-5 text-[#1E3A5F]" />
            <div className="mt-3 text-xs text-[#4B5563]">Формат обучения</div>
            <div className="mt-1 font-display text-lg font-bold text-[#111827]">
              Очный · Лабораторный
            </div>
            <div className="mt-1 text-xs text-[#4B5563]">с доступом к киберполигону</div>
          </div>
          <div className="card-elevated rounded-xl p-5">
            <GraduationCap className="h-5 w-5 text-[#0F766E]" />
            <div className="mt-3 text-xs text-[#4B5563]">Итог обучения</div>
            <div className="mt-1 font-display text-lg font-bold text-[#111827]">
              Гос. диплом + Портфолио
            </div>
            <div className="mt-1 text-xs text-[#4B5563]">и стажировка у партнёров</div>
          </div>
        </div>

        {/* Навыки выпускника */}
        <div className="card-elevated rounded-xl p-6">
          <h2 className="font-display text-xl font-bold text-[#111827]">
            Ключевые навыки выпускника
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {COMPETENCIES.map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-[#111827]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Интерактивный учебный план */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
            Учебный план по курсам и семестрам
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Выберите курс, чтобы посмотреть дисциплины, количество часов и практические работы.
          </p>
        </div>

        <CurriculumTabs />
      </section>
    </div>
  );
}
