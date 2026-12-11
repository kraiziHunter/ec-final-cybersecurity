export const PHISHING_CASES = [
  {
    id: 'ph-1',
    source: 'Банковское уведомление (Email)',
    sender: 'security@optima-b0nk-kg.com',
    subject: 'СРОЧНО: Ваша карта заблокирована, подтвердите операцию',
    link: 'http://optima-b0nk-kg.com/verify-card?id=9912',
    body: 'Обнаружен подозрительный перевод на 18 500 сом. У вас есть 30 минут, чтобы перейти по ссылке, ввести номер карты, CVV и код из SMS для отмены.',
    isPhishing: true,
    redFlags: [
      'Подменный домен: вместо «bank» написано «b0nk» через ноль',
      'Незащищённый протокол http:// без TLS-шифрования',
      'Искусственная срочность («30 минут») и запрос CVV / SMS-кода',
    ],
  },
  {
    id: 'ph-2',
    source: 'Портал Госуслуг / Түндүк (SMS)',
    sender: 'TUNDUK-INFO',
    subject: 'Получена компенсация — подтвердите получение',
    link: 'https://tunduk-gov-pay.xyz/claim',
    body: 'Вам начислена выплата по программе поддержки. Для зачисления авторизуйтесь через облачную ЭЦП на новом портале.',
    isPhishing: true,
    redFlags: [
      'Сторонний коммерческий домен .xyz вместо официального государственного .gov.kg',
      'Приманка с неожиданной денежной выплатой',
    ],
  },
  {
    id: 'ph-3',
    source: 'Администрация колледжа (Email)',
    sender: 'ITDepartment@college.edu.kg',
    subject: 'Расписание открытой лекции по сетевой безопасности',
    link: 'https://college.edu.kg/events/network-lecture',
    body: 'Уважаемые студенты! В четверг в 14:00 в аудитории 204 состоится открытая лекция. Регистрация и ввод паролей не требуются.',
    isPhishing: false,
    redFlags: [
      'Подлинный адрес отправителя ITDepartment@college.edu.kg',
      'Информационное письмо без запроса паролей, кодов или скачивания файлов',
    ],
  },
  {
    id: 'ph-4',
    source: 'Служба доставки (Мессенджер)',
    sender: '+996 555 ••• 402',
    subject: 'Посылка на ваше имя ожидает подтверждения адреса',
    link: 'https://bit.ly/dostavka-track-941',
    body: 'Курьер не смог дозвониться. Скачайте квитанцию Tracking_Order_2026.apk и подтвердите данные карты для оплаты 50 сом за хранение.',
    isPhishing: true,
    redFlags: [
      'Сокращённая ссылка (bit.ly), скрывающая реальный адрес сайта',
      'Предложение скачать установочный файл Android (.apk) под видом квитанции',
      'Запрос данных карты за «символическую» доплату',
    ],
  },
  {
    id: 'ph-5',
    source: 'GitHub Security (Email)',
    sender: 'noreply@github.com',
    subject: '[GitHub] A personal access token was added to your account',
    link: 'https://github.com/settings/tokens',
    body: 'A fine-grained personal access token was created on your account. If this was you, you can safely ignore this email. Otherwise, revoke it in Settings.',
    isPhishing: false,
    redFlags: [
      'Официальный домен отправителя github.com и прямая ссылка на github.com/settings/tokens',
      'Нет давления и нет формы ввода пароля по стороннему адресу',
    ],
  },
  {
    id: 'ph-6',
    source: 'Поддержка колледжа (Email)',
    sender: 'admin@ec-c0llege-support.ru',
    subject: 'Ваш студенческий Wi-Fi и почта будут отключены сегодня',
    link: 'https://ec-c0llege-support.ru/reset-pass',
    body: 'В связи с миграцией сервера срочно введите текущий пароль от учётной записи колледжа, чтобы сохранить доступ к материалам.',
    isPhishing: true,
    redFlags: [
      'Опечатка в домене: «c0llege» через ноль и чужая доменная зона .ru',
      'Требование ввести текущий пароль на внешнем сайте',
    ],
  },
];

export const HYGIENE_TIPS = [
  {
    id: 'hyg-1',
    title: 'Двухфакторная защита (2FA)',
    desc: 'Даже если злоумышленник узнает пароль, без второго фактора (TOTP-код в приложении или аппаратный ключ) он не войдёт в аккаунт.',
  },
  {
    id: 'hyg-2',
    title: 'Менеджеры паролей',
    desc: 'Храните уникальные пароли длиной от 12–16 символов в Bitwarden или KeePassXC. Один пароль = один сервис.',
  },
  {
    id: 'hyg-3',
    title: 'Защита от социальной инженерии',
    desc: 'Срочность, страх блокировки и «выигрыши» — главные триггеры мошенников. Перепроверяйте информацию через официальный сайт или звонок.',
  },
  {
    id: 'hyg-4',
    title: 'Безопасность публичного Wi-Fi',
    desc: 'В кафе и на вокзалах не входите в банковские приложения без HTTPS/VPN и отключайте автоподключение к открытым сетям.',
  },
];

export const COMMON_WEAK_PASSWORDS = [
  '123456',
  '12345678',
  '123456789',
  'password',
  'qwerty',
  'qwerty123',
  'admin',
  'letmein',
  '111111',
  'iloveyou',
  'passw0rd',
  'bishkek',
  'college',
];
