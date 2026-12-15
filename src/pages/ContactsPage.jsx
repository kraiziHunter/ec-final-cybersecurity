import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { COLLEGE_CONFIG } from '../data/collegeConfig';
import { submitApplication } from '../services/applicationsService';

const PHONE_REGEX = /^(\+996|0)\s*\(?\d{3}\)?[\s-]?\d{2,3}[\s-]?\d{2}[\s-]?\d{2}$/;

export default function ContactsPage() {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    grade: 'После 9 класса',
    topic: 'Поступление на «Кибербезопасность»',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = 'Введите ФИО (минимум 2 символа).';
    }
    if (!PHONE_REGEX.test(form.phone.trim())) {
      next.phone = 'Введите телефон в формате +996 XXX XX XX XX или 0XXX XX XX XX.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Опишите ваш вопрос подробнее (минимум 10 символов).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const saved = await submitApplication(form);
      setSubmitted(saved);
      setForm({
        fullName: '',
        phone: '',
        grade: 'После 9 класса',
        topic: 'Поступление на «Кибербезопасность»',
        message: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          <MapPin className="h-3.5 w-3.5" />
          КОНТАКТЫ И ПРИЁМНАЯ КОМИССИЯ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Контакты {COLLEGE_CONFIG.institution}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          {COLLEGE_CONFIG.legalName} · {COLLEGE_CONFIG.department}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="cyber-card space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Приёмная комиссия и кампус
            </h2>

            <div className="space-y-3 text-xs text-[var(--text-secondary)]">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Адрес кампуса</div>
                  <div>{COLLEGE_CONFIG.address}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">График работы</div>
                  <div>{COLLEGE_CONFIG.schedule}</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Телефоны</div>
                  <div className="font-mono text-[var(--text-primary)]">{COLLEGE_CONFIG.phone}</div>
                  <div className="font-mono">
                    Доп.: {COLLEGE_CONFIG.extraPhones.join(', ')}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Электронная почта</div>
                  <div className="font-mono">{COLLEGE_CONFIG.emails.join(' · ')}</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[var(--border-color)] pt-4">
              <a
                href={COLLEGE_CONFIG.admissionPortal}
                target="_blank"
                rel="noreferrer"
                className="btn-primary inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold"
              >
                <span>Портал поступления</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={COLLEGE_CONFIG.website}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold"
              >
                <span>college.edu.kg</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={COLLEGE_CONFIG.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary inline-flex items-center gap-1.5 rounded px-3.5 py-2 font-mono text-xs font-semibold"
              >
                <span>{COLLEGE_CONFIG.instagram}</span>
              </a>
              <a
                href="https://2gis.kg/bishkek/search/%D0%A1%D1%83%D1%85%D1%8D-%D0%91%D0%B0%D1%82%D0%BE%D1%80%D0%B0%2023"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>2GIS карта</span>
              </a>
              <a
                href="https://maps.google.com/?q=42.8339,74.6184"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold"
              >
                <span>Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div id="apply" className="cyber-card p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Задать вопрос или оставить заявку на поступление
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Направление подготовки: {COLLEGE_CONFIG.department}
          </p>

          {submitted && (
            <div className="mt-4 flex items-start gap-2.5 rounded border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-500">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <div className="font-mono font-semibold">Заявка #{submitted.id} сохранена</div>
                <div className="mt-0.5">
                  Приёмная комиссия {COLLEGE_CONFIG.institution} свяжется с вами в рабочее время (
                  {COLLEGE_CONFIG.schedule}).
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  ФИО абитуриента / родителя *
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Например: Асанов Тимур"
                  className="cyber-input w-full rounded px-3 py-2 text-xs"
                />
                {errors.fullName && (
                  <p className="mt-1 text-[11px] text-red-500">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Телефон для связи *
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+996 226 14 22 22"
                  className="cyber-input w-full rounded px-3 py-2 font-mono text-xs"
                />
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-red-500">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  База поступления
                </label>
                <select
                  value={form.grade}
                  onChange={(e) => updateField('grade', e.target.value)}
                  className="cyber-input w-full rounded px-3 py-2 text-xs"
                >
                  <option value="После 9 класса">После 9 класса</option>
                  <option value="После 11 класса">После 11 класса</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Тема обращения
                </label>
                <select
                  value={form.topic}
                  onChange={(e) => updateField('topic', e.target.value)}
                  className="cyber-input w-full rounded px-3 py-2 text-xs"
                >
                  <option value="Поступление на «Кибербезопасность»">
                    Поступление на «Кибербезопасность»
                  </option>
                  <option value="Грантовый конкурс (9 класс)">
                    Грантовый конкурс (9 класс)
                  </option>
                  <option value="День открытых дверей и экскурсия">
                    День открытых дверей и экскурсия
                  </option>
                  <option value="Учебный план и стажировки">Учебный план и стажировки</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Ваш вопрос или комментарий *
              </label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder="Напишите, что вас интересует по обучению или документам..."
                className="cyber-input w-full rounded px-3 py-2 text-xs"
              />
              {errors.message && (
                <p className="mt-1 text-[11px] text-red-500">{errors.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary inline-flex items-center gap-2 rounded px-4 py-2.5 text-xs font-semibold disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? 'Отправка...' : 'Отправить заявку'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
