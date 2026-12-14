import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Sparkles } from 'lucide-react';
import CareerQuiz, { getSavedCareerTrack } from '../components/CareerQuiz';

const CAREER_TRACKS = [
  {
    title: 'SOC Analyst L1',
    desc: 'Мониторинг событий безопасности в SIEM, первичный анализ алертов и реагирование на инциденты.',
    stack: ['SIEM', 'Sysmon', 'Log Analysis', 'MITRE ATT&CK'],
  },
  {
    title: 'Network Security Engineer',
    desc: 'Защита корпоративных сетей, настройка межсетевых экранов, VPN-туннелей и анализ трафика.',
    stack: ['Wireshark', 'nftables', 'WireGuard', 'TCP/IP'],
  },
  {
    title: 'Junior Pentester / AppSec',
    desc: 'Тестирование веб-приложений и API на уязвимости, проверка конфигураций и составление отчётов.',
    stack: ['OWASP Top 10', 'Burp Suite', 'Kali Linux', 'Python'],
  },
  {
    title: 'Linux Systems Administrator',
    desc: 'Развёртывание, харденинг и сопровождение Linux-серверов, контейнеров и резервного копирования.',
    stack: ['Ubuntu', 'Bash', 'Docker', 'SSH / PKI'],
  },
];

// TODO: заменить на реальных партнёров
const PARTNER_SECTORS = [
  'Коммерческие банки Бишкека (отделы ИБ и SOC)',
  'Телеком-операторы и интернет-провайдеры',
  'IT-компании и студии веб-разработки',
  'Аудиторские и финтех-организации',
];

export default function CareerPage() {
  const [recommendedTrack, setRecommendedTrack] = useState(() => getSavedCareerTrack());

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          <Briefcase className="h-3.5 w-3.5" />
          КАРЬЕРА И СТАЖИРОВКИ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Кем работают специалисты направления
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Четыре базовых карьерных трека, интерактивный тест профориентации и стажировки в командах
          безопасности.
        </p>
      </div>

      <CareerQuiz onTrackRecommended={setRecommendedTrack} />

      <div className="grid gap-5 md:grid-cols-2">
        {CAREER_TRACKS.map((track) => {
          const isRecommended = recommendedTrack === track.title;
          return (
            <div
              key={track.title}
              style={isRecommended ? { borderColor: 'var(--border-hover)' } : undefined}
              className="cyber-card space-y-3 rounded-xl p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {track.title}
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
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{track.desc}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {track.stack.map((tech) => (
                  <span
                    key={tech}
                    className="cyber-soft rounded px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              {track.title === 'Network Security Engineer' && (
                <div className="pt-2">
                  <Link
                    to="/cyber-lab?tool=network"
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold"
                  >
                    <span>Тренажёр CIDR и Firewall в Cyber Lab</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <section className="cyber-card space-y-4 rounded-xl p-6">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
          <Building2 className="h-4 w-4" />
          <span>СТАЖИРОВКИ И ПАРТНЁРСТВО</span>
        </div>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Направления практики в индустрии
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {PARTNER_SECTORS.map((item) => (
            <div
              key={item}
              className="cyber-soft rounded-lg px-4 py-3 text-xs text-[var(--text-primary)]"
            >
              {item}
            </div>
          ))}
        </div>
        <div className="pt-2">
          <Link
            to="/projects"
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            <span>Смотреть проекты и CTF</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
