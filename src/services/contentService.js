import { CONFIRMED_PARTNERS, GRADUATE_ROLES } from '../data/career';
import { CURRICULUM_DATA } from '../data/curriculum';
import { CVE_FALLBACK } from '../data/cveFallback';
import { FAQ_DATA } from '../data/faq';
import { NEWS_DATA } from '../data/news';
import { CTF_ACHIEVEMENTS, CTF_CATEGORIES, PROJECTS_DATA } from '../data/projects';
import { HYGIENE_TIPS, PHISHING_CASES } from '../data/securityLab';
import { TEACHERS_DATA } from '../data/teachers';
import { USE_REMOTE_DB } from './config';

export async function getNews() {
  if (USE_REMOTE_DB) {
    // Точка интеграции для загрузки коллекции 'news' из Firestore/Supabase
  }
  return NEWS_DATA;
}

export async function getNewsById(id) {
  const list = await getNews();
  return list.find((item) => item.id === String(id)) || null;
}

export async function getProjects() {
  if (USE_REMOTE_DB) {
    // Точка интеграции для загрузки коллекции 'projects'
  }
  return PROJECTS_DATA;
}

export async function getCtfData() {
  return {
    categories: CTF_CATEGORIES,
    achievements: CTF_ACHIEVEMENTS,
  };
}

export async function getCurriculum() {
  return CURRICULUM_DATA;
}

export async function getCareerData() {
  return {
    roles: GRADUATE_ROLES,
    partners: CONFIRMED_PARTNERS,
  };
}

export async function getTeachers() {
  return TEACHERS_DATA;
}

export async function getFaq() {
  return FAQ_DATA;
}

export async function getPhishingCases() {
  return PHISHING_CASES;
}

export async function getHygieneTips() {
  return HYGIENE_TIPS;
}

export async function getCveFallback() {
  return CVE_FALLBACK;
}

export async function fetchLiveCveFeed(limit = 6) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const response = await fetch(`https://cve.circl.lu/api/last/${limit}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const raw = await response.json();
    if (!Array.isArray(raw) || raw.length === 0) {
      throw new Error('Empty CVE response');
    }

    const normalized = raw.slice(0, limit).map((item, idx) => ({
      id: item.id || item.cveMetadata?.cveId || `CVE-LIVE-${idx + 1}`,
      cvss: Number(item.cvss ?? item.cvss3 ?? 7.5),
      published: (item.Published || item.published || new Date().toISOString()).slice(0, 10),
      summary:
        item.summary ||
        item.descriptions?.[0]?.value ||
        'Описание уязвимости получено из публичной базы CVE.',
    }));

    return { source: 'live', items: normalized };
  } catch {
    return { source: 'fallback', items: CVE_FALLBACK.slice(0, limit) };
  } finally {
    clearTimeout(timer);
  }
}
