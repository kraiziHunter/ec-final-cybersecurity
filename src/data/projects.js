// TODO: заменить на реальные данные колледжа
export const STUDENT_PROJECTS = [
  {
    id: 'proj-1',
    title: 'ScannerXSS — сканер уязвимостей учебных веб-форм',
    category: 'Веб-безопасность',
    author: 'Команда CyberLab (3 курс)',
    year: '2026',
    stack: ['Python', 'React', 'OWASP ZAP API'],
    summary:
      'Инструмент автоматической проверки студенческих веб-проектов на отражённый XSS, отсутствие CSRF-токенов и небезопасные HTTP-заголовки.',
  },
  {
    id: 'proj-2',
    title: 'NetGuard Mini — визуализатор трафика и аномалий VLAN',
    category: 'Сети',
    author: 'Токтосунов Бекжан (2 курс)',
    year: '2026',
    stack: ['Go', 'Wireshark', 'Suricata'],
    summary:
      'Панель мониторинга локальной сети лаборатории: фиксирует ARP-спуфинг, сканирование портов и подозрительные DNS-запросы в реальном времени.',
  },
  {
    id: 'proj-3',
    title: 'VaultPass — локальный аудит стойкости паролей и хешей',
    category: 'Криптография',
    author: 'Алимова Диана (2 курс)',
    year: '2026',
    stack: ['JavaScript', 'Web Crypto API', 'Argon2'],
    summary:
      'Браузерное приложение без серверной части для оценки энтропии паролей и демонстрации лавинного эффекта алгоритма SHA-256.',
  },
  {
    id: 'proj-4',
    title: 'BishkekCTF Platform — тренировочный полигон задач',
    category: 'CTF',
    author: 'Сборная колледжа «ShieldKG»',
    year: '2026',
    stack: ['Docker', 'CTFd', 'Linux'],
    summary:
      'Контейнеризированный набор из 24 учебных заданий по обратной разработке, криптоанализу и веб-эксплуатации для подготовки первокурсников.',
  },
  {
    id: 'proj-5',
    title: 'ZeroPhish — тренажёр распознавания фишинговых писем',
    category: 'Веб-безопасность',
    author: 'Мамытов Эльдар (3 курс)',
    year: '2025',
    stack: ['React', 'Tailwind CSS', 'SPF/DMARC'],
    summary:
      'Интерактивный модуль обучения цифровой гигиене для школьников и студентов первого курса с разбором реальных уловок злоумышленников.',
  },
  {
    id: 'proj-6',
    title: 'WireMesh Lab — автоматизация защищённых VPN-туннелей',
    category: 'Сети',
    author: 'Ким Артур (3 курс)',
    year: '2025',
    stack: ['WireGuard', 'Ansible', 'Linux'],
    summary:
      'Набор плейбуков для быстрого развёртывания изолированных учебных подсетей между кампусом и облачными стендами.',
  },
];

export const CTF_ACHIEVEMENTS = [
  {
    id: 'ctf-1',
    event: 'Central Asia Cyber Cup 2026',
    place: '1 место (Лига колледжей)',
    team: 'ShieldKG',
    date: 'Ноябрь 2026',
    category: 'Attack-Defense / Jeopardy',
    note: 'Решили все задачи по сетевой форензике и веб-безопасности за 4 часа до финиша.',
  },
  {
    id: 'ctf-2',
    event: 'Bishkek InfoSec Olympiad',
    place: '2 место',
    team: 'Aegis Juniors',
    date: 'Май 2026',
    category: 'Jeopardy CTF',
    note: 'Дебют команды 2 курса: высокий результат в категориях Crypto и OSINT.',
  },
  {
    id: 'ctf-3',
    event: 'National Digital Defense Challenge',
    place: 'Финалисты (Топ-5)',
    team: 'ShieldKG',
    date: 'Декабрь 2025',
    category: 'Blue Team / SOC',
    note: 'Успешно отразили серию имитационных атак на инфраструктуру учебного банка.',
  },
];
