import { createContext, useContext, useEffect, useState } from 'react';

const LANG_KEY = 'ec-cyber-lang';

export const LANGUAGES = [
  { id: 'ru', label: 'Русский', short: 'RU', native: 'Русский (по умолчанию)' },
  { id: 'en', label: 'English', short: 'EN', native: 'English' },
  { id: 'ky', label: 'Кыргызча', short: 'KY', native: 'Кыргыз тили' },
];

const TRANSLATIONS = {
  ru: {
    'nav.home': 'Главная',
    'nav.learning': 'Обучение',
    'nav.practice': 'Практика',
    'nav.careerNews': 'Карьера и новости',
    'nav.contacts': 'Контакты',
    'nav.curriculum': 'Программа (6 семестров)',
    'nav.learn': 'Модули и конспекты',
    'nav.cheatsheets': 'Шпаргалки и команды',
    'nav.about': 'О направлении и FAQ',
    'nav.teachers': 'Преподаватели',
    'nav.cyberLab': 'Cyber Lab (инструменты)',
    'nav.projects': 'Проекты и CTF-арена',
    'nav.career': 'Карьера и партнёры',
    'nav.news': 'Новости и события',
    'header.account': 'Кабинет',
    'header.search': 'Поиск по сайту (Ctrl+K)',
    'header.streak': 'УДАРНЫЙ РЕЖИМ (STREAK)',
    'header.days': 'дн.',
    'dash.overview': 'Обзор',
    'dash.progress': 'Прогресс',
    'dash.saved': 'Избранное',
    'dash.settings': 'Настройки',
    'dash.settingsTitle': 'Настройки аккаунта',
    'dash.profileName': 'Никнейм / Имя профиля',
    'dash.saveProfile': 'Сохранить профиль',
    'dash.savedOk': 'Изменения сохранены',
    'dash.logout': 'Выйти из аккаунта',
    'dash.languageTitle': 'Язык интерфейса',
    'dash.languageHint': 'Сохраняется автоматически',
    'dash.languageDesc': 'Выберите язык навигации и личного кабинета.',
    'home.ctaLab': 'Открыть Cyber Lab',
    'home.ctaApply': 'Поступить на направление',
  },
  en: {
    'nav.home': 'Home',
    'nav.learning': 'Learning',
    'nav.practice': 'Practice',
    'nav.careerNews': 'Career & News',
    'nav.contacts': 'Contacts',
    'nav.curriculum': 'Curriculum (6 semesters)',
    'nav.learn': 'Modules & Notes',
    'nav.cheatsheets': 'Cheatsheets & CLI',
    'nav.about': 'About & FAQ',
    'nav.teachers': 'Faculty',
    'nav.cyberLab': 'Cyber Lab (tools)',
    'nav.projects': 'Projects & CTF Arena',
    'nav.career': 'Career & Partners',
    'nav.news': 'News & Events',
    'header.account': 'Account',
    'header.search': 'Search site (Ctrl+K)',
    'header.streak': 'LEARNING STREAK',
    'header.days': 'd.',
    'dash.overview': 'Overview',
    'dash.progress': 'Progress',
    'dash.saved': 'Saved',
    'dash.settings': 'Settings',
    'dash.settingsTitle': 'Account Settings',
    'dash.profileName': 'Display Name / Nickname',
    'dash.saveProfile': 'Save Profile',
    'dash.savedOk': 'Changes saved',
    'dash.logout': 'Sign out',
    'dash.languageTitle': 'Interface Language',
    'dash.languageHint': 'Saved automatically',
    'dash.languageDesc': 'Choose the language for navigation and your dashboard.',
    'home.ctaLab': 'Open Cyber Lab',
    'home.ctaApply': 'Apply Now',
  },
  ky: {
    'nav.home': 'Башкы бет',
    'nav.learning': 'Окуу',
    'nav.practice': 'Практика',
    'nav.careerNews': 'Карьера жана жаңылыктар',
    'nav.contacts': 'Байланыш',
    'nav.curriculum': 'Окуу планы (6 семестр)',
    'nav.learn': 'Модулдар жана конспекттер',
    'nav.cheatsheets': 'Шпаргалкалар жана буйруктар',
    'nav.about': 'Багыт жөнүндө и FAQ',
    'nav.teachers': 'Мугалимдер',
    'nav.cyberLab': 'Cyber Lab (куралдар)',
    'nav.projects': 'Долбоорлор жана CTF',
    'nav.career': 'Карьера жана өнөктөштөр',
    'nav.news': 'Жаңылыктар',
    'header.account': 'Кабинет',
    'header.search': 'Сайттан издөө (Ctrl+K)',
    'header.streak': 'КҮНДӨЛҮК СЕРИЯ (STREAK)',
    'header.days': 'күн',
    'dash.overview': 'Жалпы',
    'dash.progress': 'Прогресс',
    'dash.saved': 'Тандалгандар',
    'dash.settings': 'Жөндөөлөр',
    'dash.settingsTitle': 'Аккаунт жөндөөлөрү',
    'dash.profileName': 'Профиль аты / Никнейм',
    'dash.saveProfile': 'Профилди сактоо',
    'dash.savedOk': 'Өзгөртүүлөр сакталды',
    'dash.logout': 'Аккаунттан чыгуу',
    'dash.languageTitle': 'Интерфейс тили',
    'dash.languageHint': 'Автоматтык сакталат',
    'dash.languageDesc': 'Навигация жана жеке кабинеттин тилин тандаңыз.',
    'home.ctaLab': 'Cyber Lab ачуу',
    'home.ctaApply': 'Тапшыруу',
  },
};

const LanguageContext = createContext({
  lang: 'ru',
  setLang: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'ru' || saved === 'en' || saved === 'ky') return saved;
    } catch {
      // ignore storage access issues
    }
    return 'ru';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage access issues
    }
  }, [lang]);

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.ru[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
