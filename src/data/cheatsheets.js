export const LINUX_KALI_COMMANDS = [
  {
    group: 'Файлы и права',
    items: [
      { cmd: 'ls -la', desc: 'Показать все файлы с правами и владельцами' },
      { cmd: 'chmod 755 script.sh', desc: 'Выдать права rwxr-xr-x на исполнение скрипта' },
      { cmd: 'find / -perm -4000 2>/dev/null', desc: 'Найти все файлы с SUID-битом' },
      { cmd: 'grep -rn "password" /etc/ 2>/dev/null', desc: 'Рекурсивный поиск строки в конфигах' },
    ],
  },
  {
    group: 'Сеть и диагностика',
    items: [
      { cmd: 'ss -tulnp', desc: 'Показать открытые TCP/UDP порты и процессы' },
      { cmd: 'ip a && ip route', desc: 'Показать IP-адреса и таблицу маршрутизации' },
      { cmd: 'nmap -sV -sC -p- <target>', desc: 'Полное сканирование портов, версий и скриптов' },
      { cmd: 'tcpdump -i eth0 -nn port 443', desc: 'Перехват пакетов на интерфейсе без DNS-резолвинга' },
    ],
  },
  {
    group: 'Логи и процессы',
    items: [
      { cmd: 'ps aux | grep python', desc: 'Найти запущенные процессы Python' },
      { cmd: 'journalctl -u ssh -n 50', desc: 'Последние 50 строк журнала службы SSH' },
      { cmd: 'tail -f /var/log/auth.log', desc: 'Мониторинг попыток входа в реальном времени' },
      { cmd: 'sha256sum file.iso', desc: 'Посчитать контрольную сумму SHA-256 файла' },
    ],
  },
];

export const PORTS_AND_PROTOCOLS = [
  {
    port: '21',
    proto: 'TCP',
    service: 'FTP',
    risk: 'Высокий',
    notes: 'Передача логинов и файлов без шифрования; возможен анонимный вход (anonymous). Замена: SFTP.',
  },
  {
    port: '22',
    proto: 'TCP',
    service: 'SSH / SFTP',
    risk: 'Средний',
    notes: 'Защищённый удалённый доступ. Риск: Brute-Force паролей. Защита: вход по ключам и fail2ban.',
  },
  {
    port: '23',
    proto: 'TCP',
    service: 'Telnet',
    risk: 'Критический',
    notes: 'Устаревший протокол удалённого терминала: весь трафик и пароли идут открытым текстом.',
  },
  {
    port: '25 / 587',
    proto: 'TCP',
    service: 'SMTP',
    risk: 'Средний',
    notes: 'Отправка почты. Риск: Open Relay и спуфинг писем без настроенных SPF / DKIM / DMARC.',
  },
  {
    port: '53',
    proto: 'UDP / TCP',
    service: 'DNS',
    risk: 'Средний',
    notes: 'Разрешение имён. Риск: DNS Amplification DDoS, утечка зоны (AXFR) и DNS-туннелирование.',
  },
  {
    port: '80',
    proto: 'TCP',
    service: 'HTTP',
    risk: 'Высокий',
    notes: 'Нешифрованный веб-трафик (перехват MITM). Должен принудительно перенаправляться на 443.',
  },
  {
    port: '443',
    proto: 'TCP',
    service: 'HTTPS (TLS)',
    risk: 'Низкий',
    notes: 'Шифрованный веб-трафик. Важно использовать TLS 1.2/1.3 и актуальные шифронаборы.',
  },
  {
    port: '445',
    proto: 'TCP',
    service: 'SMB',
    risk: 'Критический',
    notes: 'Общие папки Windows. Нельзя открывать в интернет (атаки EternalBlue, шифровальщики).',
  },
  {
    port: '3306',
    proto: 'TCP',
    service: 'MySQL',
    risk: 'Высокий',
    notes: 'СУБД MySQL/MariaDB. Должна слушать только localhost (127.0.0.1) или внутреннюю подсеть.',
  },
  {
    port: '3389',
    proto: 'TCP / UDP',
    service: 'RDP',
    risk: 'Критический',
    notes: 'Удалённый рабочий стол Windows. Главная цель Brute-Force и Ransomware при открытии наружу.',
  },
  {
    port: '5432',
    proto: 'TCP',
    service: 'PostgreSQL',
    risk: 'Высокий',
    notes: 'СУБД PostgreSQL. Закрывайте фаерволом от внешнего интернета, оставляя доступ только бэкенду.',
  },
];

export const SECURITY_GLOSSARY = [
  {
    term: 'Zero-Day (0-day)',
    category: 'Уязвимости',
    definition: 'Уязвимость, о которой ещё не известно разработчику и для которой пока нет официального патча.',
  },
  {
    term: 'SQL Injection (SQLi)',
    category: 'AppSec',
    definition: 'Внедрение произвольного SQL-кода через нефильтрованный пользовательский ввод в запрос к базе данных.',
  },
  {
    term: 'XSS (Cross-Site Scripting)',
    category: 'AppSec',
    definition: 'Выполнение вредоносного JavaScript-кода в браузере жертвы на доверенном сайте.',
  },
  {
    term: 'CSRF',
    category: 'AppSec',
    definition: 'Межсайтовая подделка запроса — выполнение нежелательного действия от имени авторизованного пользователя.',
  },
  {
    term: 'IDOR',
    category: 'AppSec',
    definition: 'Небезопасная прямая ссылка на объект: доступ к чужим данным сменой ID без проверки прав на сервере.',
  },
  {
    term: 'MITM (Man-in-the-Middle)',
    category: 'Сети',
    definition: 'Атака «человек посередине», при которой злоумышленник перехватывает или подменяет трафик между узлами.',
  },
  {
    term: 'Phishing / IDN Spoofing',
    category: 'Соц. инженерия',
    definition: 'Выманивание учётных данных с помощью поддельных писем и доменов (в том числе через Punycode xn--).',
  },
  {
    term: 'SIEM',
    category: 'SOC',
    definition: 'Система сбора, корреляции и анализа событий безопасности из разных источников в реальном времени.',
  },
  {
    term: 'SOC (Security Operations Center)',
    category: 'SOC',
    definition: 'Центр мониторинга и реагирования на инциденты информационной безопасности (уровни L1–L3).',
  },
  {
    term: 'OSINT',
    category: 'Разведка',
    definition: 'Сбор и анализ информации из открытых источников (DNS, Whois, публичные репозитории, соцсети).',
  },
  {
    term: 'CVE / CVSS',
    category: 'Уязвимости',
    definition: 'CVE — единый идентификатор уязвимости; CVSS — числовая шкала оценки её критичности (0–10).',
  },
  {
    term: 'k-Anonymity (HIBP)',
    category: 'Криптография',
    definition: 'Метод проверки пароля по утечкам с отправкой только первых 5 символов SHA-1, не раскрывая сам пароль.',
  },
  {
    term: 'Salt (Соль)',
    category: 'Криптография',
    definition: 'Уникальная случайная строка, добавляемая к паролю перед хешированием для защиты от радужных таблиц.',
  },
  {
    term: 'MFA / 2FA',
    category: 'Защита доступа',
    definition: 'Многофакторная аутентификация: подтверждение входа минимум двумя независимыми факторами.',
  },
  {
    term: 'Least Privilege',
    category: 'Архитектура',
    definition: 'Принцип наименьших привилегий: пользователю и процессу выдаются только минимально необходимые права.',
  },
  {
    term: 'Ransomware',
    category: 'Угрозы',
    definition: 'Вредоносное ПО-вымогатель, которое шифрует файлы жертвы и требует выкуп за расшифровку.',
  },
];
