import { USE_REMOTE_DB } from './config';

const APPLICATIONS_STORAGE_KEY = 'ec_cyber_applications_v1';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readStoredApplications() {
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function submitApplication(data) {
  await delay(300);

  const record = {
    id: `EC-SEC-${Math.floor(1000 + Math.random() * 9000)}`,
    fullName: data.fullName,
    phone: data.phone,
    base: data.base,
    message: data.message || '',
    createdAt: new Date().toISOString(),
  };

  if (USE_REMOTE_DB) {
    // Точка интеграции с Firebase Firestore (collection: 'applications') или Supabase
    throw new Error('Remote DB mode is enabled, but cloud client is not initialized yet.');
  }

  const current = readStoredApplications();
  try {
    localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify([record, ...current]));
  } catch {
    // Игнорируем ошибку квоты браузера
  }

  return record;
}

export async function getApplications() {
  await delay(120);

  if (USE_REMOTE_DB) {
    return [];
  }

  return readStoredApplications();
}
