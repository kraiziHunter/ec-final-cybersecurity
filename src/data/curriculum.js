export const CURRICULUM_DATA = [
  {
    year: 1,
    tabTitle: 'Семестр 01 — Основы',
    subtitle: 'Foundations: сети и протоколы, Linux, основы криптографии и английский для IT',
    courses: [
      {
        code: 'SEC-101',
        title: 'Сети и протоколы (TCP/IP, OSI)',
        semester: 'Семестр 01',
        hours: 108,
        description:
          'Архитектура компьютерных сетей, адресация IPv4/IPv6, маршрутизация, DNS/DHCP и анализ пакетов.',
        tools: ['TCP/IP', 'OSI', 'Wireshark'],
      },
      {
        code: 'SEC-102',
        title: 'Linux и командная строка (Ubuntu / Kali Linux, Bash)',
        semester: 'Семестр 01',
        hours: 120,
        description:
          'Файловая система Linux, права доступа, управление процессами, сетевые утилиты и автоматизация на Bash.',
        tools: ['Ubuntu', 'Kali Linux', 'Bash'],
      },
      {
        code: 'SEC-103',
        title: 'Основы криптографии',
        semester: 'Семестр 01',
        hours: 96,
        description:
          'Симметричное и асимметричное шифрование, хэш-функции, цифровые подписи и базовая гигиена ключей.',
        tools: ['SHA-256', 'AES', 'OpenSSL'],
      },
      {
        code: 'ENG-104',
        title: 'Английский для IT',
        semester: 'Семестр 01',
        hours: 72,
        description:
          'Техническая терминология информационной безопасности, чтение документации CVE и стандартов.',
        tools: ['Technical English', 'RFC', 'CVE Docs'],
      },
    ],
  },
  {
    year: 2,
    tabTitle: 'Семестр 02 — Код и системы',
    subtitle: 'Systems & Code: Python для ИБ, архитектура ОС, безопасность БД и модели угроз',
    courses: [
      {
        code: 'SEC-201',
        title: 'Python для задач безопасности',
        semester: 'Семестр 02',
        hours: 120,
        description:
          'Автоматизация проверок, работа с сокетами, парсинг логов и написание утилит анализа трафика.',
        tools: ['Python', 'Git', 'REST API'],
      },
      {
        code: 'SEC-202',
        title: 'Архитектура ОС и безопасность Windows / AD',
        semester: 'Семестр 02',
        hours: 108,
        description:
          'Устройство учётных записей, права доступа, групповые политики и аудит событий операционных систем.',
        tools: ['Windows Server', 'Active Directory', 'Sysinternals'],
      },
      {
        code: 'SEC-203',
        title: 'Базы данных и защита от SQL-инъекций',
        semester: 'Семестр 02',
        hours: 96,
        description:
          'Проектирование таблиц, разграничение прав в СУБД, параметризованные запросы и резервное копирование.',
        tools: ['PostgreSQL', 'SQL', 'Parameterized Queries'],
      },
      {
        code: 'SEC-204',
        title: 'Цифровая гигиена и моделирование угроз',
        semester: 'Семестр 02',
        hours: 72,
        description:
          'Классификация угроз, защита от фишинга и социальной инженерии, стандарты аутентификации 2FA / Passkeys.',
        tools: ['Threat Modeling', 'FIDO2', 'KeePassXC'],
      },
    ],
  },
  {
    year: 3,
    tabTitle: 'Семестр 03 — Защита систем',
    subtitle: 'System Defense: сетевая защита, безопасность веба, управление рисками и аудит сети',
    courses: [
      {
        code: 'SEC-301',
        title: 'Сетевая безопасность (Firewall, VPN)',
        semester: 'Семестр 03',
        hours: 112,
        description:
          'Построение защищённых периметров, настройка межсетевых экранов, сегментация VLAN и VPN-туннели.',
        tools: ['Firewall', 'WireGuard', 'nftables'],
      },
      {
        code: 'SEC-302',
        title: 'Безопасность веб-приложений (OWASP Top 10, XSS/SQLi)',
        semester: 'Семестр 03',
        hours: 120,
        description:
          'Поиск и устранение уязвимостей веб-приложений, инъекций, ошибок аутентификации и контроля доступа.',
        tools: ['OWASP Top 10', 'Burp Suite', 'SQLi / XSS'],
      },
      {
        code: 'SEC-303',
        title: 'Управление рисками',
        semester: 'Семестр 03',
        hours: 84,
        description:
          'Оценка угроз, классификация активов, матрицы рисков и базовые политики информационной безопасности.',
        tools: ['Risk Matrix', 'ISO 27001', 'Policies'],
      },
      {
        code: 'PRJ-304',
        title: 'Семестровый проект: Аудит корпоративной сети',
        semester: 'Семестр 03',
        hours: 120,
        description:
          'Комплексный аудит лабораторной инфраструктуры, выявление уязвимостей и подготовка отчёта по защите.',
        tools: ['Nmap', 'Wireshark', 'Audit Report'],
      },
    ],
  },
  {
    year: 4,
    tabTitle: 'Семестр 04 — Атака и защита',
    subtitle: 'Offense & Defense: пентест, SOC/SIEM, реагирование на инциденты и цифровая форензика',
    courses: [
      {
        code: 'SEC-401',
        title: 'Этичный хакинг и тестирование на проникновение (Pentesting)',
        semester: 'Семестр 04',
        hours: 128,
        description:
          'Методология пентеста, разведка, эксплуатация уязвимостей в изолированных стендах и составление отчётов.',
        tools: ['Kali Linux', 'Nmap', 'Metasploit'],
      },
      {
        code: 'SEC-402',
        title: 'SOC и мониторинг безопасности (SIEM)',
        semester: 'Семестр 04',
        hours: 120,
        description:
          'Сбор логов с серверов и рабочих станций, правила корреляции, мониторинг алертов и триаж событий.',
        tools: ['SIEM', 'Sysmon', 'Log Analysis'],
      },
      {
        code: 'SEC-403',
        title: 'Реагирование на инциденты (Incident Response)',
        semester: 'Семестр 04',
        hours: 108,
        description:
          'Локализация угроз, сдерживание атак, восстановление сервисов и пост-инцидентный разбор (Playbooks).',
        tools: ['IR Playbooks', 'MITRE ATT&CK', 'Triage'],
      },
      {
        code: 'SEC-404',
        title: 'Цифровая форензика (Digital Forensics)',
        semester: 'Семестр 04',
        hours: 108,
        description:
          'Исследование образов дисков, дампов оперативной памяти, сетевого трафика (.pcap) и артефактов ОС.',
        tools: ['PCAP', 'Memory Dump', 'Forensics'],
      },
    ],
  },
  {
    year: 5,
    tabTitle: 'Семестр 05 — DevSecOps и полигон',
    subtitle: 'Cloud & DevSecOps: контейнеры, CI/CD, прикладная PKI и командные CTF-тренировки',
    courses: [
      {
        code: 'SEC-501',
        title: 'Безопасность контейнеров и Docker',
        semester: 'Семестр 05',
        hours: 108,
        description:
          'Изоляция процессов, минимизация образов, сканирование зависимостей и защита окружения выполнения.',
        tools: ['Docker', 'Trivy', 'Linux Hardening'],
      },
      {
        code: 'SEC-502',
        title: 'DevSecOps и защита пайплайнов CI/CD',
        semester: 'Семестр 05',
        hours: 108,
        description:
          'Интеграция SAST/DAST-проверок, управление секретами и предотвращение атак на цепочку поставок.',
        tools: ['CI/CD', 'SAST / DAST', 'Secrets Mgmt'],
      },
      {
        code: 'SEC-503',
        title: 'Прикладная криптография и PKI (TLS / JWT)',
        semester: 'Семестр 05',
        hours: 96,
        description:
          'Инфраструктура открытых ключей, настройка TLS 1.3, аудит подписей JWT и защита API.',
        tools: ['TLS 1.3', 'PKI', 'JWT'],
      },
      {
        code: 'SEC-504',
        title: 'Командный киберполигон и подготовка к CTF',
        semester: 'Семестр 05',
        hours: 120,
        description:
          'Соревновательные тренировки формата Attack-Defense и Jeopardy по веб-безопасности, криптографии и форензике.',
        tools: ['CTF Arena', 'Attack-Defense', 'Writeups'],
      },
    ],
  },
  {
    year: 6,
    tabTitle: 'Семестр 06 — Индустрия',
    subtitle: 'Industry Launch: стажировка у партнёров, дипломный проект, сертификация и Demo Day',
    courses: [
      {
        code: 'IND-601',
        title: 'Производственная стажировка у компании-партнёра',
        semester: 'Семестр 06',
        hours: 180,
        description:
          'Практика на реальных задачах команд информационной безопасности, SOC и аудита у партнёров колледжа.',
        tools: ['EPAM', 'APRD', 'Production SOC'],
      },
      {
        code: 'IND-602',
        title: 'Выпускной дипломный проект',
        semester: 'Семестр 06',
        hours: 144,
        description:
          'Разработка или аудит системы безопасности с практической демонстрацией и технической документацией.',
        tools: ['AppSec', 'NetSec', 'Documentation'],
      },
      {
        code: 'IND-603',
        title: 'Подготовка к индустриальной сертификации',
        semester: 'Семестр 06',
        hours: 72,
        description:
          'Систематизация знаний по сетям, защите периметра, криптографии и стандартам безопасности для экзаменов.',
        tools: ['CompTIA Security+', 'eJPT', 'Exam Prep'],
      },
      {
        code: 'IND-604',
        title: 'Финальная защита на Demo Day',
        semester: 'Семестр 06',
        hours: 48,
        description:
          'Публичная защита дипломного проекта перед преподавателями колледжа и представителями IT-индустрии.',
        tools: ['Demo Day', 'Live Demo', 'Portfolio'],
      },
    ],
  },
];
