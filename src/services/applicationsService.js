import { USE_REMOTE_DB } from './config';

const APPLICATIONS_STORAGE_KEY = 'ec_cyber_applications_v1';

export async function submitApplication(data) {
  const entry = {
    id: `APP-${Date.now().toString(36).toUpperCase()}`,
    fullName: data.fullName.trim(),
    phone: data.phone.trim(),
    grade: data.grade,
    topic: data.topic,
    message: data.message.trim(),
    createdAt: new Date().toISOString(),
  };

  if (USE_REMOTE_DB) {
    // Точка интеграции с Firestore/Supabase при необходимости
  }

  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify([entry, ...list]));
  } catch {
    // Ignore storage quota errors
  }

  return entry;
}

export async function getApplications() {
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
