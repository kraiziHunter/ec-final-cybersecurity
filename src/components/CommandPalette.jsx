import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Code2,
  CornerDownLeft,
  Flag,
  Moon,
  Newspaper,
  Search,
  Sun,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { isLightTheme, useTheme } from '../context/ThemeContext';
import { LINUX_KALI_COMMANDS, PORTS_AND_PROTOCOLS } from '../data/cheatsheets';
import { CTF_CHALLENGES } from '../data/ctfChallenges';
import { LEARNING_MODULES } from '../data/learningModules';
import { NEWS_DATA } from '../data/news';
import { PROJECTS_DATA } from '../data/projects';

const STATIC_PAGES = [
  { id: 'pg-home', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Главная (Command Center)', subtitle: 'Интерактивный терминал, радар CVE и новости', to: '/', keywords: 'home main главная терминал' },
  { id: 'pg-learn', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Учебные модули', subtitle: 'Интерактивные уроки Linux, сети, OWASP и квизы', to: '/learn', keywords: 'learn modules уроки модули' },
  { id: 'pg-cheatsheets', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Шпаргалки ИБ', subtitle: 'Команды Linux/Kali, порты TCP/UDP и HTTP-заголовки', to: '/cheatsheets', keywords: 'cheatsheets linux kali ports шпаргалки' },
  { id: 'pg-lab', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Cyber Lab (6 инструментов)', subtitle: 'Пароли, фишинг, URL, крипто-песочница, CVE и Firewall', to: '/cyber-lab', keywords: 'lab tools лаборатория' },
  { id: 'pg-curriculum', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Программа обучения', subtitle: '3 уровня подготовки и дорожная карта навыков', to: '/curriculum', keywords: 'curriculum программа уровни' },
  { id: 'pg-career', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Карьера и профориентация', subtitle: '4 трека в ИБ и тест «Какой трек тебе подходит?»', to: '/career', keywords: 'career soc pentester network тест карьера' },
  { id: 'pg-projects', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Проекты и CTF-арена', subtitle: 'Студенческие разработки и 6 практических CTF-задач', to: '/projects', keywords: 'projects ctf проекты арена' },
  { id: 'pg-news', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Новости и события', subtitle: 'Анонсы CTF-турниров, воркшопов и дайджесты', to: '/news', keywords: 'news новости события' },
  { id: 'pg-about', group: 'Страницы', tag: 'СТРАНИЦА', title: 'О направлении и FAQ', subtitle: 'Ключевые компетенции и ответы на частые вопросы', to: '/about', keywords: 'about faq вопросы' },
  { id: 'pg-dashboard', group: 'Страницы', tag: 'СТРАНИЦА', title: 'Личный кабинет', subtitle: 'Профиль, прогресс CTF, бейджи, закладки и заметки', to: '/dashboard', keywords: 'dashboard profile кабинет закладки' },
];

const LAB_TOOLS = [
  { id: 'lab-pw', group: 'Cyber Lab', tag: 'LAB', title: '1. Пароли, HIBP и Passphrase', subtitle: 'Проверка утечек k-Anonymity (SHA-1) и CSPRNG-генератор', to: '/cyber-lab?tool=password', keywords: 'password hibp pwned passphrase пароль утечка' },
  { id: 'lab-phish', group: 'Cyber Lab', tag: 'LAB', title: '2. Фишинг-квиз (6 кейсов)', subtitle: 'Тренажёр выявления поддельных писем и доменов', to: '/cyber-lab?tool=phishing', keywords: 'phishing quiz фишинг письмо' },
  { id: 'lab-url', group: 'Cyber Lab', tag: 'LAB', title: '3. URL-анализатор и Punycode', subtitle: 'Декодирование xn--, Open Redirect и очистка UTM-меток', to: '/cyber-lab?tool=url', keywords: 'url punycode utm redirect ссылка' },
  { id: 'lab-crypto', group: 'Cyber Lab', tag: 'LAB', title: '4. Крипто-песочница (AES, JWT, ROT13)', subtitle: 'SHA-256 файлов, AES-GCM, проверка HS256, Base64, Hex', to: '/cyber-lab?tool=crypto', keywords: 'crypto aes gcm jwt hs256 sha256 base64 hex rot13' },
  { id: 'lab-cve', group: 'Cyber Lab', tag: 'LAB', title: '5. Живой радар CVE', subtitle: 'Поиск уязвимостей, фильтры CRIT/HIGH/MED и NVD', to: '/cyber-lab?tool=cve', keywords: 'cve nvd cvss уязвимости радар' },
  { id: 'lab-net', group: 'Cyber Lab', tag: 'LAB', title: '6. Сеть: CIDR и тренажёр Firewall', subtitle: 'Калькулятор подсетей IPv4 и симулятор правил пакетов', to: '/cyber-lab?tool=network', keywords: 'network cidr subnet firewall nftables сеть маска' },
];

function getItemIcon(tag) {
  switch (tag) {
    case 'LAB':
      return Wrench;
    case 'CTF':
      return Flag;
    case 'МОДУЛЬ':
      return BookOpen;
    case 'ШПАРГАЛКА':
      return Terminal;
    case 'НОВОСТЬ':
      return Newspaper;
    case 'ПРОЕКТ':
      return Code2;
    default:
      return ArrowRight;
  }
}

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const isLight = isLightTheme(theme);

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const allItems = useMemo(() => {
    const moduleItems = LEARNING_MODULES.map((m) => ({
      id: `mod-${m.id}`,
      group: 'Модули обучения',
      tag: 'МОДУЛЬ',
      title: `Модуль ${m.number}: ${m.title}`,
      subtitle: m.summary,
      to: '/learn',
      keywords: `${m.title} ${m.summary} модуль урок`,
    }));

    const ctfItems = CTF_CHALLENGES.map((c) => ({
      id: `ctf-${c.id}`,
      group: 'Мини-CTF арена',
      tag: 'CTF',
      title: `${c.code} · ${c.title} (+${c.points} pts)`,
      subtitle: `${c.category} · ${c.difficulty}`,
      to: '/projects#ctf-arena',
      keywords: `${c.code} ${c.category} ${c.title} ctf flag`,
    }));

    const cheatCmdItems = LINUX_KALI_COMMANDS.flatMap((grp) =>
      grp.items.map((item, idx) => ({
        id: `cmd-${grp.group}-${idx}`,
        group: 'Шпаргалки',
        tag: 'ШПАРГАЛКА',
        title: item.cmd,
        subtitle: `${grp.group} · ${item.desc}`,
        to: '/cheatsheets',
        keywords: `${item.cmd} ${item.desc} ${grp.group} linux kali`,
      }))
    );

    const portItems = PORTS_AND_PROTOCOLS.map((p) => ({
      id: `port-${p.port}`,
      group: 'Шпаргалки',
      tag: 'ШПАРГАЛКА',
      title: `Порт ${p.port} (${p.proto}) — ${p.service}`,
      subtitle: `Риск: ${p.risk} · ${p.notes}`,
      to: '/cheatsheets',
      keywords: `port ${p.port} ${p.service} ${p.proto} порт`,
    }));

    const projectItems = PROJECTS_DATA.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Проекты',
      tag: 'ПРОЕКТ',
      title: p.title,
      subtitle: `${p.category} · ${p.stack.join(', ')}`,
      to: '/projects',
      keywords: `${p.title} ${p.category} ${p.stack.join(' ')} ${p.summary}`,
    }));

    const newsItems = NEWS_DATA.map((n) => ({
      id: `news-${n.id}`,
      group: 'Новости',
      tag: 'НОВОСТЬ',
      title: n.title,
      subtitle: `${n.category} · ${n.date}`,
      to: `/news/${n.id}`,
      keywords: `${n.title} ${n.category} ${n.excerpt || ''}`,
    }));

    const themeAction = {
      id: 'act-theme',
      group: 'Действия',
      tag: 'ДЕЙСТВИЕ',
      title: isLight ? 'Переключить на тёмную тему' : 'Переключить на светлую тему',
      subtitle: 'Мгновенная смена темы оформления портала',
      action: 'toggle-theme',
      keywords: 'theme dark light тема тёмная светлая',
    };

    return [
      ...LAB_TOOLS,
      ...STATIC_PAGES,
      themeAction,
      ...ctfItems,
      ...moduleItems,
      ...projectItems,
      ...newsItems,
      ...cheatCmdItems,
      ...portItems,
    ];
  }, [isLight]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.slice(0, 14);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return allItems
      .filter((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.tag} ${item.keywords}`.toLowerCase();
        return tokens.every((tok) => haystack.includes(tok));
      })
      .slice(0, 18);
  }, [allItems, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-idx="${selectedIdx}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIdx, open]);

  if (!open) return null;

  const runItem = (item) => {
    if (!item) return;
    if (item.action === 'toggle-theme') {
      toggleTheme();
      onClose();
      return;
    }
    if (item.to) {
      navigate(item.to);
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIdx((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runItem(filtered[selectedIdx]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Быстрый поиск по порталу"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 sm:pt-24 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        style={{ backgroundColor: 'var(--bg-primary)' }}
        className="cyber-card w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
      >
        {/* Строка поиска */}
        <div className="flex items-center gap-3 border-b border-[var(--border-color)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по Cyber Lab, CTF, шпаргалкам, портам, модулям, новостям..."
            className="w-full bg-transparent font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть поиск"
            className="btn-secondary flex h-7 w-7 shrink-0 items-center justify-center rounded-md cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Результаты */}
        <div ref={listRef} className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center font-mono text-xs text-[var(--text-muted)]">
              Ничего не найдено по запросу «{query}». Попробуйте: CIDR, JWT, nmap, порт 22, CTF, тема.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIdx;
              const Icon =
                item.action === 'toggle-theme'
                  ? isLight
                    ? Moon
                    : Sun
                  : getItemIcon(item.tag);

              return (
                <button
                  key={item.id}
                  type="button"
                  data-idx={idx}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => runItem(item)}
                  style={
                    active
                      ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                      : undefined
                  }
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active ? '' : 'hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 opacity-85" />
                    <div className="min-w-0">
                      <div className="truncate font-display text-xs font-bold sm:text-sm">
                        {item.title}
                      </div>
                      <div
                        className={`truncate text-[11px] ${
                          active ? 'opacity-80' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      active
                        ? 'border-current/30 opacity-90'
                        : 'border-[var(--border-color)] text-[var(--text-muted)]'
                    }`}
                  >
                    {item.tag}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Подсказки клавиш */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2 font-mono text-[10px] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span>↑↓ навигация</span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" /> открыть
            </span>
            <span>Esc закрыть</span>
          </div>
          <span>COMMAND PALETTE // {allItems.length} записей</span>
        </div>
      </div>
    </div>
  );
}
