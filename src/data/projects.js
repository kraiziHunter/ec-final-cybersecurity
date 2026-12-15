export const PROJECTS_DATA = [
  {
    id: 'pr-1',
    title: 'Аудит защищённости корпоративной сети (семестровый проект)',
    category: 'Сетевая безопасность',
    author: 'Студенты 2 семестра · E|C',
    year: '2026',
    stack: ['Nmap', 'Firewall', 'WireGuard', 'Wireshark'],
    summary:
      'Комплексное сканирование лабораторной сети, выявление открытых портов, настройка правил фильтрации и отчёт по устранению рисков.',
  },
  {
    id: 'pr-2',
    title: 'SOC-мониторинг и анализ сетевого трафика',
    category: 'SOC и Форензика',
    author: 'Лаборатория SOC · E|C',
    year: '2026',
    stack: ['SIEM', 'Sysmon', 'Python', 'PCAP'],
    summary:
      'Сбор событий безопасности с Linux-узлов, корреляция подозрительных SSH-подключений и разбор инцидентов в формате SOC Triage.',
  },
  {
    id: 'pr-3',
    title: 'Веб-портал направления «Кибербезопасность» E|C',
    category: 'Веб-безопасность',
    author: 'Команда Cyber Security · E|C',
    year: '2026',
    stack: ['React', 'Web Crypto API', 'OWASP Top 10', 'Firebase'],
    summary:
      'Учебный портал с интерактивными лабораториями: локальный анализатор паролей, тренажёр фишинга, JWT-инспектор и CTF-арена.',
  },
  {
    id: 'pr-4',
    title: 'CTF Writeups & Security Tools',
    category: 'CTF и Инструменты',
    author: 'CTF-команда E|C',
    year: '2026',
    stack: ['Kali Linux', 'Python', 'Base64', 'ROT13'],
    summary:
      'Сборник разборов заданий по веб-безопасности, криптографии, анализу логов и набору утилит для быстрой декодировки артефактов.',
  },
];

export const CTF_CATEGORIES = [
  { code: 'WEB', title: 'Web Exploitation', desc: 'Поиск SQLi, XSS, обход авторизации и ошибок логики в веб-сервисах.' },
  { code: 'CRYPTO', title: 'Cryptography', desc: 'Криптоанализ слабых шифров, работа с RSA, XOR, хэшами и подписями.' },
  { code: 'FORENSICS', title: 'Digital Forensics', desc: 'Анализ дампов трафика (.pcap), логов серверов и образов памяти.' },
  { code: 'NETWORK', title: 'Network Defense', desc: 'Анализ сетевых пакетов, поиск аномалий и защита периметра.' },
  { code: 'OSINT', title: 'Open Source Intel', desc: 'Разведка по открытым источникам, проверка доменов и DNS-записей.' },
];

export const CTF_ACHIEVEMENTS = [
  {
    id: 'ctf-1',
    event: 'Внутренний CTF-турнир E|C Engineering College',
    place: 'Ежесеместровый финал',
    team: 'Студенты 2–3 семестров',
    date: '2026',
    focus: 'Web / Crypto / Forensics',
  },
  {
    id: 'ctf-2',
    event: 'Практический хакатон по сетевой безопасности E|C',
    place: 'Защита стендов',
    team: 'Команды направления Cyber Security',
    date: '2026',
    focus: 'Firewall / VPN / Traffic Analysis',
  },
  {
    id: 'ctf-3',
    event: 'Demo Day: Защита семестровых проектов по аудиту сетей',
    place: 'Оценка жюри и партнёров',
    team: 'Выпускные группы E|C',
    date: '2026',
    focus: 'Network Audit / SOC Triage',
  },
];
