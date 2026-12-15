export const GRADUATE_ROLES = [
  {
    id: 'role-pentester',
    title: 'Pentester',
    subtitle: 'Специалист по тестированию на проникновение',
    desc: 'Поиск уязвимостей в веб-приложениях, API и корпоративных сетях в рамках легального аудита безопасности.',
    stack: ['Kali Linux', 'Burp Suite', 'Nmap', 'OWASP Top 10'],
  },
  {
    id: 'role-soc',
    title: 'SOC-аналитик',
    subtitle: 'Аналитик центра мониторинга безопасности',
    desc: 'Мониторинг событий в SIEM, первичный триаж инцидентов, анализ логов и реагирование на атаки.',
    stack: ['SIEM', 'Sysmon', 'MITRE ATT&CK', 'Log Analysis'],
  },
  {
    id: 'role-netsec',
    title: 'Инженер по сетевой безопасности',
    subtitle: 'Network Security Engineer',
    desc: 'Настройка межсетевых экранов, защищённых VPN-туннелей, сегментации сетей и анализ трафика.',
    stack: ['Firewall', 'WireGuard', 'Wireshark', 'TCP/IP'],
  },
  {
    id: 'role-consultant',
    title: 'Консультант по информационной безопасности',
    subtitle: 'Information Security Consultant',
    desc: 'Оценка рисков, аудит соответствия стандартам безопасности и разработка рекомендаций по защите бизнеса.',
    stack: ['Risk Management', 'ISO 27001', 'Security Audit', 'Policies'],
  },
  {
    id: 'role-forensics',
    title: 'Специалист по цифровой форензике',
    subtitle: 'Digital Forensics Specialist',
    desc: 'Расследование киберинцидентов, анализ дампов памяти, дисковых образов и сетевых захватов (.pcap).',
    stack: ['Digital Forensics', 'PCAP', 'Memory Analysis', 'Linux'],
  },
  {
    id: 'role-devsecops',
    title: 'DevSecOps-инженер',
    subtitle: 'Инженер безопасной разработки и инфраструктуры',
    desc: 'Автоматизация проверок безопасности в CI/CD, харденинг контейнеров и контроль зависимостей кода.',
    stack: ['Docker', 'CI/CD Security', 'Linux', 'Python'],
  },
];

// TODO: добавить логотипы и названия остальных компаний-партнёров колледжа
export const CONFIRMED_PARTNERS = [
  {
    id: 'partner-epam',
    name: 'EPAM',
    focus: 'Международная IT-компания: инженерные практики, стажировки и технические ревью',
  },
  {
    id: 'partner-aprd',
    name: 'APRD',
    focus: 'Индустриальный партнёр по практическим кейсам и проектной подготовке студентов',
  },
];
