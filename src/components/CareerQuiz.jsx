import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { recordXpActivity } from '../services/progressService';

const STORAGE_KEY = 'ec_cyber_career_track_v1';

export const TRACK_META = {
  soc: {
    id: 'soc',
    title: 'SOC Analyst L1',
    tagline: 'Расследование инцидентов, SIEM-алерты и защита в реальном времени',
    firstSteps: [
      'Освойте анализ журналов auth.log, Sysmon и базовые матрицы MITRE ATT&CK.',
      'Пройдите тренажёр фишинга и задачу FOR-01 (SOC Triage) на мини-CTF арене.',
    ],
    practiceTo: '/cyber-lab?tool=cve',
    practiceLabel: 'Открыть радар CVE и мониторинг',
  },
  network: {
    id: 'network',
    title: 'Network Security Engineer',
    tagline: 'Архитектура защищённых сетей, Firewall, VPN и разбор пакетов',
    firstSteps: [
      'Уверенно считайте подсети CIDR и изучите фильтры отображения Wireshark.',
      'Пройдите все 3 миссии тренажёра правил Firewall в Cyber Lab.',
    ],
    practiceTo: '/cyber-lab?tool=network',
    practiceLabel: 'Открыть CIDR и тренажёр Firewall',
  },
  appsec: {
    id: 'appsec',
    title: 'Junior Pentester / AppSec',
    tagline: 'Поиск уязвимостей в веб-приложениях, API, JWT и аудит кода',
    firstSteps: [
      'Изучите OWASP Top 10 (SQLi, XSS, IDOR) и работу с HTTP-прокси Burp Suite.',
      'Проверьте JWT-инспектор (HS256 / alg: none) и решите задачи WEB-01 и WEB-02 в CTF.',
    ],
    practiceTo: '/cyber-lab?tool=crypto',
    practiceLabel: 'Открыть JWT-инспектор и крипто-песочницу',
  },
  linux: {
    id: 'linux',
    title: 'Linux Systems Administrator',
    tagline: 'Харденинг серверов, Bash-автоматизация, Docker и контроль доступа',
    firstSteps: [
      'Отточите работу с правами rwx/SUID, systemd, SSH-ключами и контейнерами Docker.',
      'Изучите модуль «Linux CLI и права доступа» и шпаргалку команд в портале.',
    ],
    practiceTo: '/learn',
    practiceLabel: 'Перейти к модулю Linux CLI',
  },
};

const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: 'Какая задача в кибербезопасности кажется вам самой увлекательной?',
    options: [
      {
        label: 'Расследовать подозрительные алерты, искать следы взлома в логах и ловить атакующих',
        scores: { soc: 2, linux: 1 },
      },
      {
        label: 'Проектировать сети, настраивать фаерволы, VPN-туннели и разбирать сетевые пакеты',
        scores: { network: 2, linux: 1 },
      },
      {
        label: 'Искать баги в веб-сайтах, обходить проверки авторизации и тестировать API',
        scores: { appsec: 2, soc: 1 },
      },
      {
        label: 'Настраивать Linux-серверы, автоматизировать рутину на Bash и укреплять инфраструктуру',
        scores: { linux: 2, network: 1 },
      },
    ],
  },
  {
    id: 'q2',
    question: 'В компании произошёл инцидент безопасности. Что вы проверите в первую очередь?',
    options: [
      {
        label: 'Таймлайн событий в SIEM, логи аутентификации и фишинговые письма пользователям',
        scores: { soc: 2 },
      },
      {
        label: 'Дамп сетевого трафика (Wireshark), открытые порты и правила межсетевого экрана',
        scores: { network: 2, soc: 1 },
      },
      {
        label: 'HTTP-запросы к веб-приложению, JWT-токены и возможные SQLi/XSS-инъекции',
        scores: { appsec: 2 },
      },
      {
        label: 'Запущенные процессы, cron-задачи, права доступа файлов и SSH-ключи на сервере',
        scores: { linux: 2, soc: 1 },
      },
    ],
  },
  {
    id: 'q3',
    question: 'Какой набор инструментов хочется освоить глубже всего?',
    options: [
      { label: 'SIEM, Sysmon, MITRE ATT&CK, расследование фишинга', scores: { soc: 2 } },
      { label: 'Wireshark, tcpdump, nftables, WireGuard, BGP/CIDR', scores: { network: 2 } },
      { label: 'Burp Suite, OWASP ZAP, Kali Linux, DevTools, Python', scores: { appsec: 2 } },
      { label: 'Ubuntu Server, Bash, Docker, systemd, SSH/PKI', scores: { linux: 2 } },
    ],
  },
  {
    id: 'q4',
    question: 'Как вы относитесь к чтению и написанию кода?',
    options: [
      {
        label: 'Предпочитаю читать логи и писать короткие запросы/правила детекта, а не большие приложения',
        scores: { soc: 2, network: 1 },
      },
      {
        label: 'Люблю разбираться в чужом коде веб-приложений и писать PoC-скрипты на Python/JS',
        scores: { appsec: 2 },
      },
      {
        label: 'Пишу Bash-скрипты, конфиги (YAML/Dockerfile) и автоматизирую развёртывание',
        scores: { linux: 2, network: 1 },
      },
      {
        label: 'Больше нравятся протоколы, таблицы маршрутизации и декларативные правила фильтрации',
        scores: { network: 2 },
      },
    ],
  },
  {
    id: 'q5',
    question: 'Какую категорию вы выберете первой на CTF-турнире?',
    options: [
      { label: 'Forensics / Logs — разбор дампов, журналов и восстановление хронологии атаки', scores: { soc: 2, network: 1 } },
      { label: 'Network / Traffic — анализ .pcap и поиск скрытых каналов передачи данных', scores: { network: 2 } },
      { label: 'Web Exploitation & Crypto — взлом веб-логики, JWT, обход фильтров', scores: { appsec: 2 } },
      { label: 'Linux / PrivEsc — поиск SUID-бинарников и ошибок конфигурации ОС', scores: { linux: 2, appsec: 1 } },
    ],
  },
  {
    id: 'q6',
    question: 'Какой результат вашей работы приносит наибольшее удовлетворение?',
    options: [
      { label: 'Вовремя замеченный инцидент и предотвращённая атака на пользователей', scores: { soc: 2 } },
      { label: 'Чисто сегментированная сеть, где ни один лишний пакет не пройдёт периметр', scores: { network: 2 } },
      { label: 'Найденная критическая уязвимость до того, как её обнаружил злоумышленник', scores: { appsec: 2 } },
      { label: 'Стабильный, защищённый и воспроизводимый сервер, работающий без сбоев', scores: { linux: 2 } },
    ],
  },
];

function computeTrackRanking(answers) {
  const totals = { soc: 0, network: 0, appsec: 0, linux: 0 };
  answers.forEach((optIdx, qIdx) => {
    const opt = QUIZ_QUESTIONS[qIdx]?.options[optIdx];
    if (!opt) return;
    Object.entries(opt.scores).forEach(([trackId, pts]) => {
      totals[trackId] += pts;
    });
  });

  const maxPossible = 12;
  const ranked = Object.entries(totals)
    .map(([id, score]) => ({
      ...TRACK_META[id],
      score,
      pct: Math.min(100, Math.round((score / maxPossible) * 100)),
    }))
    .sort((a, b) => b.score - a.score);

  return ranked;
}

export function getSavedCareerTrack() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export default function CareerQuiz({ onTrackRecommended }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const ranking = useMemo(() => computeTrackRanking(answers), [answers]);
  const winner = ranking[0];

  const handleSelectOption = (optIdx) => {
    const nextAnswers = [...answers.slice(0, step), optIdx];
    setAnswers(nextAnswers);

    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep(step + 1);
    } else {
      const finalRanked = computeTrackRanking(nextAnswers);
      const topTrack = finalRanked[0];
      setFinished(true);
      try {
        const hadPrevious = Boolean(localStorage.getItem(STORAGE_KEY));
        localStorage.setItem(STORAGE_KEY, topTrack.title);
        if (!hadPrevious) {
          recordXpActivity(25);
        }
      } catch {
        // Ignore storage error
      }
      if (onTrackRecommended) {
        onTrackRecommended(topTrack.title);
      }
    }
  };

  const handleRestart = () => {
    setStep(0);
    setAnswers([]);
    setFinished(false);
  };

  const currentQuestion = QUIZ_QUESTIONS[step];
  const progressPct = finished
    ? 100
    : Math.round((step / QUIZ_QUESTIONS.length) * 100);

  return (
    <section id="career-quiz" className="cyber-card space-y-5 rounded-xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
            <Compass className="h-4 w-4" />
            <span>ПРОФОРИЕНТАЦИЯ В ИБ // 6 ВОПРОСОВ</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
            Какой трек в кибербезопасности тебе подходит?
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Ответьте на 6 практических вопросов, чтобы получить персональную рекомендацию трека и
            первые шаги для старта.
          </p>
        </div>

        <span className="cyber-soft rounded-md px-2.5 py-1 font-mono text-xs font-semibold text-[var(--text-primary)]">
          {finished ? 'ГОТОВО · 6/6' : `ВОПРОС ${step + 1} / ${QUIZ_QUESTIONS.length}`}
        </span>
      </div>

      {/* Прогресс-бар */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-color)]">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: 'var(--mono-strong)' }}
        />
      </div>

      {!finished ? (
        <div className="space-y-4">
          <div className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
            {currentQuestion.question}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {currentQuestion.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className="cyber-card-interactive flex items-start gap-3 rounded-xl p-4 text-left text-xs leading-relaxed text-[var(--text-primary)] cursor-pointer"
              >
                <span className="cyber-soft mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          {step > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="btn-secondary rounded-lg px-3 py-1.5 font-mono text-xs cursor-pointer"
              >
                ← Предыдущий вопрос
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="cyber-soft rounded-xl border-[var(--border-hover)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--text-primary)]">
                <Sparkles className="h-4 w-4" />
                <span>РЕКОМЕНДОВАННЫЙ ТРЕК</span>
              </span>
              <span
                style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }}
                className="rounded-md px-2.5 py-0.5 font-mono text-xs font-bold"
              >
                СОВПАДЕНИЕ {winner.pct}%
              </span>
            </div>

            <div className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              {winner.title}
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{winner.tagline}</p>

            <div className="space-y-1.5 pt-1">
              <div className="font-mono text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                С чего начать прямо сейчас
              </div>
              {winner.firstSteps.map((st, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 text-xs text-[var(--text-primary)]"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{st}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                to={winner.practiceTo}
                className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <span>{winner.practiceLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleRestart}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Пройти заново</span>
              </button>
            </div>
          </div>

          {/* Распределение по всем 4 трекам */}
          <div className="space-y-2.5">
            <div className="font-mono text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              Сравнение по всем 4 направлениям
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ranking.map((item) => (
                <div key={item.id} className="cyber-soft rounded-lg p-3 space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">{item.title}</span>
                    <span className="text-[var(--text-secondary)]">{item.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(item.pct, 6)}%`,
                        backgroundColor:
                          item.id === winner.id ? 'var(--mono-strong)' : 'var(--mono-weak)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
