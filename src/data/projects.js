// TODO: заменить на реальные проекты студентов и достижения колледжа
export const PROJECTS_DATA = [
  {
    id: 'pr-1',
    title: 'NetWatch — анализатор аномалий локальной сети',
    category: 'Сетевая безопасность',
    author: 'Студенты 2 курса',
    year: '2026',
    stack: ['Python', 'Wireshark', 'Linux'],
    summary: 'Скрипт и веб-дашборд для выявления сканирования портов, ARP-спуфинга и всплесков DNS-запросов в учебной лаборатории.',
  },
  {
    id: 'pr-2',
    title: 'XSS & Header Auditor для студенческих сайтов',
    category: 'Web Security',
    author: 'Команда AppSec Lab (3 курс)',
    year: '2026',
    stack: ['JavaScript', 'OWASP', 'CSP'],
    summary: 'Инструмент проверки HTTP-заголовков безопасности (CSP, HSTS, X-Frame-Options) и базовых векторных инъекций в формах.',
  },
  {
    id: 'pr-3',
    title: 'HashVault — демонстратор лавинного эффекта SHA-256',
    category: 'Криптография',
    author: 'Студент 2 курса',
    year: '2026',
    stack: ['Web Crypto API', 'React', 'SHA-256'],
    summary: 'Интерактивный учебный стенд, показывающий побитовое изменение хэша при правке одного символа входного текста.',
  },
  {
    id: 'pr-4',
    title: 'LogTriage CLI — быстрый парсер auth.log для SOC',
    category: 'Инструменты',
    author: 'Студенты 3 курса',
    year: '2025',
    stack: ['Python', 'Regex', 'Linux'],
    summary: 'Консольная утилита для группировки неудачных попыток SSH-входа и формирования отчёта по IP-адресам.',
  },
  {
    id: 'pr-5',
    title: 'WireLab — генератор конфигураций изолированных VPN',
    category: 'Сетевая безопасность',
    author: 'Студент 3 курса',
    year: '2025',
    stack: ['WireGuard', 'Bash', 'Ubuntu'],
    summary: 'Автоматическое развёртывание зашифрованных туннелей между учебными виртуальными машинами.',
  },
  {
    id: 'pr-6',
    title: 'JWT Inspector — локальный разбор токенов авторизации',
    category: 'Web Security',
    author: 'Студент 2 курса',
    year: '2026',
    stack: ['React', 'Base64URL', 'JWT'],
    summary: 'Утилита для проверки алгоритма подписи, срока жизни (exp) и структуры полезной нагрузки токена без отправки на сервер.',
  },
];

export const CTF_CATEGORIES = [
  { code: 'WEB', title: 'Web Exploitation', desc: 'Поиск SQLi, XSS, обход авторизации и ошибок логики в веб-сервисах.' },
  { code: 'CRYPTO', title: 'Cryptography', desc: 'Криптоанализ слабых шифров, работа с RSA, XOR, хэшами и подписями.' },
  { code: 'FORENSICS', title: 'Digital Forensics', desc: 'Анализ дампов трафика (.pcap), метаданных файлов и образов памяти.' },
  { code: 'REVERSE', title: 'Reverse Engineering', desc: 'Разбор скомпилированных бинарных файлов и поиск скрытой логики.' },
  { code: 'OSINT', title: 'Open Source Intel', desc: 'Разведка по открытым источникам, проверка доменов и цифровых следов.' },
];

export const CTF_ACHIEVEMENTS = [
  {
    id: 'ctf-1',
    event: 'Central Asia Cyber Cup 2026',
    place: '1 место (Лига колледжей)',
    team: 'E|C ShieldKG',
    date: 'Ноябрь 2026',
    focus: 'Attack-Defense / Forensics',
  },
  {
    id: 'ctf-2',
    event: 'Bishkek InfoSec Olympiad',
    place: '2 место',
    team: 'E|C Cyber Juniors',
    date: 'Май 2026',
    focus: 'Jeopardy CTF (Web + Crypto)',
  },
  {
    id: 'ctf-3',
    event: 'National Blue Team Challenge',
    place: 'Финалисты (Топ-5)',
    team: 'E|C ShieldKG',
    date: 'Декабрь 2025',
    focus: 'SOC / Реагирование на инциденты',
  },
];
