import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Sparkles } from 'lucide-react';
import CareerQuiz, { getSavedCareerTrack } from '../components/CareerQuiz';
import { COLLEGE_CONFIG } from '../data/collegeConfig';
import { getCareerData } from '../services/contentService';

export default function CareerPage() {
  const [career, setCareer] = useState({ roles: [], partners: [] });
  const [recommendedTrack, setRecommendedTrack] = useState(() => getSavedCareerTrack());

  useEffect(() => {
    getCareerData().then(setCareer);
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          <Briefcase className="h-3.5 w-3.5" />
          КАРЬЕРА И ПАРТНЁРЫ · {COLLEGE_CONFIG.institution}
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Кем работают выпускники направления «Кибербезопасность»
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Шесть ключевых профессий выпускников {COLLEGE_CONFIG.institution}, интерактивный тест
          профориентации и стажировка в 6-м семестре у компаний-партнёров.
        </p>
      </div>

      <CareerQuiz onTrackRecommended={setRecommendedTrack} />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {career.roles.map((role) => {
          const isRecommended = recommendedTrack === role.title || recommendedTrack === role.subtitle;
          return (
            <div
              key={role.id}
              style={isRecommended ? { borderColor: 'var(--border-hover)' } : undefined}
              className="cyber-card flex flex-col justify-between space-y-3 p-5"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {role.title}
                  </h2>
                  {isRecommended && (
                    <span
                      style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-bold"
                    >
                      <Sparkles className="h-3 w-3" />
                      ВАШ ТРЕК
                    </span>
                  )}
                </div>
                <div className="font-mono text-[11px] text-[var(--text-muted)]">{role.subtitle}</div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{role.desc}</p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {role.stack.map((tech) => (
                    <span
                      key={tech}
                      className="cyber-soft rounded px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                {role.title === 'Инженер по сетевой безопасности' && (
                  <Link
                    to="/cyber-lab?tool=network"
                    className="btn-secondary inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-[11px] font-semibold"
                  >
                    <span>Тренажёр CIDR и Firewall в Cyber Lab</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <section className="cyber-card space-y-4 p-6">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
          <Building2 className="h-4 w-4" />
          <span>ПОДТВЕРЖДЁННЫЕ ПАРТНЁРЫ И СТАЖИРОВКИ</span>
        </div>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Компании-партнёры {COLLEGE_CONFIG.institution}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {career.partners.map((partner) => (
            <div key={partner.id} className="cyber-soft rounded p-4 space-y-1">
              <div className="font-display text-base font-bold text-[var(--text-primary)]">
                {partner.name}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{partner.focus}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/projects"
            className="btn-primary inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold"
          >
            <span>Смотреть проекты и CTF</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contacts"
            className="btn-secondary inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold"
          >
            <span>Поступить на направление</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
