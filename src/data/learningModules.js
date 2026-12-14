export const LEARNING_MODULES = [
  {
    id: 'mod-linux-cli',
    number: '01',
    title: 'Linux CLI и права доступа',
    duration: '15 мин',
    xpReward: 40,
    summary:
      'Работа в терминале Linux, управление правами rwx, анализ процессов и поиск следов в системных журналах.',
    sections: [
      {
        title: 'Права доступа и владельцы файлов',
        text: 'В Linux права делятся на три группы: владелец (u), группа (g) и остальные (o). Каждое право имеет числовой вес: r=4, w=2, x=1.',
        commands: [
          { cmd: 'ls -la /var/www/html', desc: 'Список файлов с правами и скрытыми элементами' },
          { cmd: 'chmod 750 deploy.sh', desc: 'rwxr-x--- (полный доступ владельцу, чтение/запуск группе)' },
          { cmd: 'chown root:www-data config.env', desc: 'Смена владельца и группы файла' },
        ],
      },
      {
        title: 'Процессы, сокеты и логи',
        text: 'Администратор безопасности регулярно проверяет открытые порты, запущенные процессы и ошибки аутентификации.',
        commands: [
          { cmd: 'ss -tulnp', desc: 'Все слушающие TCP/UDP-порты и PID процессов' },
          { cmd: 'grep "Failed password" /var/log/auth.log | tail -n 20', desc: 'Последние 20 неудачных попыток входа SSH' },
          { cmd: 'find / -perm -4000 2>/dev/null', desc: 'Поиск SUID-бинарников в системе' },
        ],
      },
    ],
    quiz: [
      {
        question: 'Какое числовое значение прав соответствует rwx для владельца и r-x для группы и остальных?',
        options: ['644', '755', '700', '777'],
        correctIndex: 1,
        explanation: 'rwx = 4+2+1 = 7, r-x = 4+0+1 = 5 → 755.',
      },
      {
        question: 'Какая команда покажет открытые TCP/UDP-порты и связанные с ними процессы?',
        options: ['df -h', 'ss -tulnp', 'cat /etc/passwd', 'chmod +x'],
        correctIndex: 1,
        explanation: 'Утилита ss с флагами -tulnp выводит слушающие сокеты и процессы.',
      },
      {
        question: 'Зачем при аудите Linux ищут файлы с битом SUID (-perm -4000)?',
        options: [
          'Они запускаются с правами владельца (часто root) и могут привести к повышению привилегий',
          'Они автоматически шифруют домашнюю папку',
          'Это временные кеш-файлы браузера',
        ],
        correctIndex: 0,
        explanation: 'Небезопасно настроенный SUID-файл может позволить обычному пользователю получить права root.',
      },
    ],
  },
  {
    id: 'mod-network-wireshark',
    number: '02',
    title: 'Сети и Wireshark',
    duration: '20 мин',
    xpReward: 40,
    summary:
      'Модель TCP/IP, адресация CIDR, анализ сетевых пакетов в Wireshark и фильтрация трафика.',
    sections: [
      {
        title: 'Трёхэтапное рукопожатие TCP и CIDR',
        text: 'Установка TCP-соединения проходит через SYN → SYN-ACK → ACK. Подсети задаются маской CIDR, определяющей границу сети и хостов.',
        commands: [
          { cmd: 'ip a && ip route', desc: 'Проверка сетевых интерфейсов и таблицы маршрутизации' },
          { cmd: 'tcpdump -i eth0 port 80 -w capture.pcap', desc: 'Захват HTTP-трафика в файл для Wireshark' },
        ],
      },
      {
        title: 'Фильтры отображения Wireshark',
        text: 'Display-фильтры позволяют мгновенно находить подозрительную активность в дампе трафика.',
        commands: [
          { cmd: 'http.request.method == "POST"', desc: 'Показать только HTTP POST-запросы (логины, формы)' },
          { cmd: 'dns.qry.name contains "login"', desc: 'Поиск подозрительных DNS-запросов' },
          { cmd: 'tcp.flags.syn == 1 && tcp.flags.ack == 0', desc: 'Поиск SYN-сканирования портов' },
        ],
      },
    ],
    quiz: [
      {
        question: 'В каком порядке идут пакеты при стандартном TCP Three-Way Handshake?',
        options: ['ACK → SYN → FIN', 'SYN → SYN-ACK → ACK', 'SYN → RST → ACK'],
        correctIndex: 1,
        explanation: 'Клиент шлёт SYN, сервер отвечает SYN-ACK, клиент подтверждает ACK.',
      },
      {
        question: 'Какой фильтр Wireshark покажет только попытки установки нового TCP-соединения (признак SYN-скана)?',
        options: [
          'tcp.flags.syn == 1 && tcp.flags.ack == 0',
          'http.response.code == 200',
          'arp.opcode == 2',
        ],
        correctIndex: 0,
        explanation: 'SYN без ACK — это первый пакет при установке соединения или SYN-сканировании.',
      },
      {
        question: 'Что происходит с данными при использовании HTTP вместо HTTPS?',
        options: [
          'Данные передаются открытым текстом и видны в Wireshark',
          'Данные автоматически сжимаются и шифруются ключом AES',
          'Трафик блокируется маршрутизатором',
        ],
        correctIndex: 0,
        explanation: 'HTTP не использует TLS-шифрование, поэтому пароли и токены видны в дампе.',
      },
    ],
  },
  {
    id: 'mod-cryptography',
    number: '03',
    title: 'Криптография и хеши',
    duration: '15 мин',
    xpReward: 40,
    summary:
      'Разница между хешированием, симметричным и асимметричным шифрованием, солью, AES-GCM и безопасностью JWT.',
    sections: [
      {
        title: 'Хеширование vs Шифрование',
        text: 'Хеш (SHA-256) — односторонняя функция для проверки целостности. Для паролей применяют медленные функции с солью (bcrypt, Argon2, PBKDF2). Шифрование (AES-GCM, RSA) обратимо при наличии ключа.',
        commands: [
          { cmd: 'sha256sum kali-linux.iso', desc: 'Вычисление SHA-256 контрольной суммы файла' },
          { cmd: 'openssl rand -hex 32', desc: 'Генерация криптостойкого 256-битного ключа' },
        ],
      },
      {
        title: 'Аутентифицированное шифрование и JWT',
        text: 'Режим AES-GCM обеспечивает одновременно конфиденциальность и проверку целостности (тег аутентификации). В JWT важно проверять подпись на сервере и запрещать alg: "none".',
        commands: [
          { cmd: 'openssl enc -aes-256-cbc -pbkdf2 -in secret.txt -out secret.enc', desc: 'Шифрование файла с выводом ключа через PBKDF2' },
        ],
      },
    ],
    quiz: [
      {
        question: 'Можно ли «расшифровать» корректный хеш SHA-256 обратно в исходный текст?',
        options: [
          'Нет, хеширование — односторонняя функция',
          'Да, если использовать Base64-декодер',
          'Да, с помощью публичного ключа RSA',
        ],
        correctIndex: 0,
        explanation: 'Хеш-функции необратимы; совпадение можно проверить только перебором или по словарю.',
      },
      {
        question: 'Для чего используется случайный вектор инициализации (IV / Nonce) в AES-GCM?',
        options: [
          'Чтобы одинаковый открытый текст давал разный шифротекст',
          'Чтобы уменьшить длину пароля',
          'Чтобы отключить проверку подписи',
        ],
        correctIndex: 0,
        explanation: 'Уникальный IV гарантирует семантическую стойкость и защиту от анализа повторов.',
      },
      {
        question: 'Какая ошибка в реализации JWT является критической уязвимостью?',
        options: [
          'Наличие поля exp с временем истечения',
          'Принятие токенов с заголовком "alg": "none"',
          'Использование алгоритма HS256 с длинным секретом',
        ],
        correctIndex: 1,
        explanation: 'При alg: "none" злоумышленник может изменять payload без знания секретного ключа.',
      },
    ],
  },
  {
    id: 'mod-owasp-top10',
    number: '04',
    title: 'Веб-уязвимости OWASP Top 10',
    duration: '20 мин',
    xpReward: 40,
    summary:
      'Ключевые уязвимости веб-приложений: Broken Access Control (IDOR), SQLi, XSS, Open Redirect и защита от них.',
    sections: [
      {
        title: 'Инъекции (SQLi, XSS) и контроль доступа (IDOR)',
        text: 'IDOR возникает, когда сервер не проверяет права пользователя на запрашиваемый ID (/api/orders/105). SQLi лечится параметризованными запросами, XSS — экранированием вывода и CSP.',
        commands: [
          { cmd: "SELECT * FROM users WHERE id = ?", desc: 'Безопасный параметризованный SQL-запрос (Prepared Statement)' },
          { cmd: "Content-Security-Policy: default-src 'self'", desc: 'HTTP-заголовок CSP для смягчения последствий XSS' },
        ],
      },
      {
        title: 'Проверка безопасности URL и редиректов',
        text: 'Параметры ?next= или ?redirect= без белого списка доменов позволяют перенаправлять жертву на фишинговый сайт (Open Redirect).',
        commands: [
          { cmd: 'curl -I https://example.com', desc: 'Проверка HTTP-заголовков безопасности (HSTS, CSP, X-Frame-Options)' },
        ],
      },
    ],
    quiz: [
      {
        question: 'Какой способ является основной защитой от SQL-инъекций?',
        options: [
          'Скрытие поля формы через CSS',
          'Использование параметризованных запросов (Prepared Statements)',
          'Кодирование запроса в Base64 на фронтенде',
        ],
        correctIndex: 1,
        explanation: 'Параметризованные запросы отделяют SQL-код от пользовательских данных на уровне драйвера БД.',
      },
      {
        question: 'Что такое IDOR (Insecure Direct Object Reference)?',
        options: [
          'Доступ к чужим объектам/данным путём подмены ID в URL или API без проверки прав на сервере',
          'Переполнение буфера в ядре Linux',
          'Подмена MAC-адреса в локальной сети',
        ],
        correctIndex: 0,
        explanation: 'IDOR относится к категории Broken Access Control (#1 в OWASP Top 10).',
      },
      {
        question: 'Какой заголовок помогает ограничить выполнение посторонних скриптов при XSS?',
        options: ['Content-Security-Policy', 'Server', 'Content-Length'],
        correctIndex: 0,
        explanation: 'CSP (Content-Security-Policy) задаёт доверенные источники скриптов и ресурсов.',
      },
    ],
  },
  {
    id: 'mod-soc-osint',
    number: '05',
    title: 'SOC, логи и OSINT',
    duration: '15 мин',
    xpReward: 40,
    summary:
      'Основы работы аналитика SOC L1: триаж алертов, индикаторы компрометации (IoC), OSINT-разведка и работа с CVE.',
    sections: [
      {
        title: 'Триаж инцидентов и IoC',
        text: 'Аналитик SOC сопоставляет события из SIEM с индикаторами компрометации (IP, домены, SHA-256 хеши файлов) и оценивает критичность по CVSS.',
        commands: [
          { cmd: 'whois example.com', desc: 'Проверка регистратора, дат создания и NS-серверов домена' },
          { cmd: 'dig +short TXT example.com', desc: 'Проверка SPF/DMARC DNS-записей домена' },
        ],
      },
      {
        title: 'Мониторинг уязвимостей (CVE & CVSS)',
        text: 'Уязвимости со скором CVSS 9.0–10.0 (Critical) требуют немедленного патчинга или компенсационных мер на WAF/Firewall.',
        commands: [
          { cmd: 'journalctl -u ssh -n 50 --no-pager', desc: 'Просмотр последних 50 записей службы SSH в systemd' },
        ],
      },
    ],
    quiz: [
      {
        question: 'Что такое IoC (Indicator of Compromise)?',
        options: [
          'Артефакт или признак атаки (вредоносный IP, домен, хеш файла, подозрительный процесс)',
          'Тип кабеля для локальной сети',
          'Лицензия на программное обеспечение',
        ],
        correctIndex: 0,
        explanation: 'IoC используются в SOC и SIEM для обнаружения уже произошедшего или текущего вторжения.',
      },
      {
        question: 'Какой диапазон баллов CVSS соответствует уровню CRITICAL?',
        options: ['0.1 – 3.9', '4.0 – 6.9', '9.0 – 10.0'],
        correctIndex: 2,
        explanation: 'По шкале CVSS v3 критический уровень начинается с 9.0 и доходит до 10.0.',
      },
      {
        question: 'Зачем при проверке фишинга смотрят дату регистрации домена через whois?',
        options: [
          'Фишинговые домены часто зарегистрированы совсем недавно (несколько часов или дней назад)',
          'Старые домены не поддерживают HTTPS',
          'Whois показывает пароль администратора сайта',
        ],
        correctIndex: 0,
        explanation: 'Свежая дата создания домена (newly registered domain) — важный признак фишинговой кампании.',
      },
    ],
  },
];
