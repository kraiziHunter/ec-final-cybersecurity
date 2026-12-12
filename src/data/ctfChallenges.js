export const CTF_ARENA_CATEGORIES = [
  'Все',
  'Decode',
  'Web',
  'Crypto',
  'Forensics / Logs',
  'OSINT',
];

export const CTF_CHALLENGES = [
  {
    id: 'ctf-decode-1',
    code: 'DEC-01',
    category: 'Decode',
    difficulty: 'Легко',
    points: 100,
    title: 'Скрытый payload в Base64',
    description:
      'В перехваченном HTTP-заголовке X-Lab-Beacon найдена закодированная строка. Декодируйте её (можно воспользоваться вкладкой Base64 в Cyber Lab) и извлеките флаг формата flag{...}.',
    artifactLabel: 'HTTP-заголовок X-Lab-Beacon',
    artifact: 'X-Lab-Beacon: YmVhY29uX29rIDo6IGZsYWd7YjRzMzY0XzFzX24wdF8zbmNyeXB0MTBufQ==',
    hints: [
      'Символы A–Z, a–z, 0–9 и суффикс "==" в конце указывают на кодирование Base64.',
      'Скопируйте значение после "X-Lab-Beacon: " и декодируйте в Cyber Lab → Крипто-песочница → Base64.',
    ],
    toolLink: { to: '/cyber-lab', label: 'Открыть Cyber Lab (Base64)' },
    flagSha256: 'b3f214a24cfb6c201a747c977b141fa28f933ca6d8f5772a913ec13c98cf3ca1',
  },
  {
    id: 'ctf-web-1',
    code: 'WEB-01',
    category: 'Web',
    difficulty: 'Легко',
    points: 150,
    title: 'Забытый JWT-токен администратора',
    description:
      'На тестовом стенде случайно остался открытым эндпоинт /api/debug/session, возвращающий JWT-токен сервисного аккаунта. Проанализируйте payload токена и найдите флаг.',
    artifactLabel: 'Ответ /api/debug/session (JWT)',
    artifact:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzdmNfYmFja3VwIiwicm9sZSI6ImFkbWluIiwibm90ZSI6ImZsYWd7and0X3A0eWwwNGRfMXNfcHVibDFjfSIsImV4cCI6MTkyNDkwNTYwMH0.cyberlab_demo_sig',
    hints: [
      'Payload JWT-токена (вторая часть между точками) закодирован в Base64URL и читается без секретного ключа.',
      'Вставьте токен в Cyber Lab → Крипто-песочница → JWT-инспектор и посмотрите поле "note".',
    ],
    toolLink: { to: '/cyber-lab', label: 'Открыть JWT-инспектор' },
    flagSha256: '87bcb116eeead47ec7fe8320e4ad99aad058a6098f5eadb5ae8249bb32a25c21',
  },
  {
    id: 'ctf-crypto-1',
    code: 'CRY-01',
    category: 'Crypto',
    difficulty: 'Средне',
    points: 150,
    title: 'Перехваченный шифр подстановки',
    description:
      'Устаревший скрипт резервного копирования маскировал секрет классическим сдвигом латинского алфавита (ROT13). Расшифруйте строку и сдайте флаг.',
    artifactLabel: 'Шифротекст (ROT13)',
    artifact: 'synt{e0g13_py4ff1p_p1cu3e}',
    hints: [
      'Префикс "synt{" — это слово "flag{" со сдвигом на 13 позиций по латинскому алфавиту (a ↔ n, b ↔ o, ...).',
      'Примените ROT13 только к латинским буквам; цифры, подчёркивания и фигурные скобки остаются без изменений.',
    ],
    flagSha256: '52f30b4fb6ee53d04204e2261971b596e6a59c55d4d8e70e896e8f7bb9d21e54',
  },
  {
    id: 'ctf-forensics-1',
    code: 'FOR-01',
    category: 'Forensics / Logs',
    difficulty: 'Средне',
    points: 200,
    title: 'Инцидент в access.log (SOC Triage)',
    description:
      'Выгружен фрагмент логов веб-сервера Nginx. Найдите IP-адрес атакующего, которому удалось выполнить SQL-инъекцию с кодом ответа HTTP 200, и соберите флаг в формате flag{IP_АТАКУЮЩЕГО}.',
    artifactLabel: 'Фрагмент /var/log/nginx/access.log',
    artifact: [
      '10.24.0.12 - - [12/Dec/2026:14:01:08 +0600] "GET / HTTP/1.1" 200 3412 "-" "Mozilla/5.0"',
      '185.220.101.44 - - [12/Dec/2026:14:01:19 +0600] "GET /.env HTTP/1.1" 403 162 "-" "curl/8.4"',
      '91.198.174.192 - - [12/Dec/2026:14:01:34 +0600] "POST /admin/login HTTP/1.1" 401 214 "-" "python-requests/2.31"',
      '203.0.113.77 - - [12/Dec/2026:14:02:05 +0600] "GET /api/users?id=1%27%20OR%201%3D1-- HTTP/1.1" 200 4812 "-" "sqlmap/1.8"',
      '198.51.100.23 - - [12/Dec/2026:14:02:18 +0600] "GET /wp-admin HTTP/1.1" 404 196 "-" "Go-http-client/1.1"',
      '10.24.0.15 - - [12/Dec/2026:14:02:41 +0600] "GET /api/status HTTP/1.1" 200 94 "-" "Mozilla/5.0"',
    ].join('\n'),
    hints: [
      'Ищите в URL признаки SQL-инъекции (%27 = кавычка, OR 1=1, комментарий --) и User-Agent автоматического сканера.',
      'Убедитесь, что код ответа равен 200, а затем оберните найденный IP в формат flag{x.x.x.x}.',
    ],
    flagSha256: '1a0b1c852206ca0044681fdc3004a86fb339acfe06312cc4932abfbf126877e8',
  },
  {
    id: 'ctf-osint-1',
    code: 'OSI-01',
    category: 'OSINT',
    difficulty: 'Средне',
    points: 200,
    title: 'След фишинговой кампании в DNS TXT',
    description:
      'При расследовании подозрительного домена из рассылки были сняты DNS-записи. В одной из TXT-записей атакующие оставили hex-метку кампании (campaign-ref). Переведите её из HEX в ASCII-текст.',
    artifactLabel: 'DNS / WHOIS выгрузка',
    artifact: [
      'Domain:     xn--80a1acny.bank-verify.xyz',
      'Created:    2026-11-29 (Registrar: FastCheap Domains Ltd)',
      'A Record:   198.51.100.88',
      'TXT Record: "v=spf1 -all"',
      'TXT Record: "campaign-ref=666c61677b646e735f7478745f6f73696e747d"',
    ].join('\n'),
    hints: [
      'Обратите внимание на строку campaign-ref — это шестнадцатеричное представление ASCII-байтов (по 2 символа на букву).',
      'Первые 4 байта 66 6c 61 67 дают "flag". Преобразуйте всю hex-строку в текст.',
    ],
    flagSha256: 'aa4bf19ef6383a787547857ad6b60ec1a12bb66a9f6d6947ed20ab18a0f28777',
  },
  {
    id: 'ctf-web-2',
    code: 'WEB-02',
    category: 'Web',
    difficulty: 'Сложно',
    points: 200,
    title: 'Аудит клиентской проверки доступа',
    description:
      'В старом фронтенд-модуле найден участок кода, который проверяет секретный ключ локально в браузере, сравнивая сдвинутые на +2 ASCII-коды. Восстановите исходную строку флага.',
    artifactLabel: 'Фрагмент legacy-auth.js',
    artifact: [
      'const encoded = [',
      '  104, 110, 99, 105, 125, 117, 50, 119, 116,',
      '  101, 53, 97, 54, 119, 102, 51, 118, 127',
      '];',
      '',
      'function checkFlag(candidate) {',
      '  return candidate.length === encoded.length &&',
      '    encoded.every((n, i) => candidate.charCodeAt(i) + 2 === n);',
      '}',
    ].join('\n'),
    hints: [
      'Каждый элемент массива encoded равен ASCII-коду символа флага плюс 2. Значит, исходный код символа равен n - 2.',
      'В консоли браузера можно выполнить: encoded.map(n => String.fromCharCode(n - 2)).join("")',
    ],
    flagSha256: '8db25eb8f572b9e4f06bd9d2af37fff69215423becd9dc9700b7dcb8c7103408',
  },
];

export const CTF_TOTAL_POINTS = CTF_CHALLENGES.reduce((sum, item) => sum + item.points, 0);
