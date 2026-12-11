import { useState } from 'react';
import { CheckCircle2, Loader2, RotateCcw, Send } from 'lucide-react';
import { submitApplication } from '../services/applicationsService';

const PHONE_REGEX = /^\+996 \(\d{3}\) \d{2}-\d{2}-\d{2}$/;

function formatPhone(raw) {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('996')) digits = digits.slice(3);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  digits = digits.slice(0, 9);
  if (!digits) return '';
  let out = '+996 (' + digits.slice(0, 3);
  if (digits.length >= 3) out += ') ';
  if (digits.length > 3) out += digits.slice(3, 5);
  if (digits.length > 5) out += '-' + digits.slice(5, 7);
  if (digits.length > 7) out += '-' + digits.slice(7, 9);
  return out;
}

export default function ApplyForm({ onSubmitted }) {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    base: 'Начальный',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);

  const validate = (values) => {
    const errs = {};
    if (!values.fullName.trim() || values.fullName.trim().length < 2) {
      errs.fullName = 'Введите ваше имя (минимум 2 символа).';
    }
    if (!PHONE_REGEX.test(values.phone.trim())) {
      errs.phone = 'Введите телефон в формате +996 (XXX) XX-XX-XX.';
    }
    if (!values.message.trim() || values.message.trim().length < 10) {
      errs.message = 'Укажите комментарий или вопрос (минимум 10 символов).';
    }
    return errs;
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const record = await submitApplication({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        base: form.base,
        message: form.message.trim(),
      });
      setCreated(record);
      setForm({ fullName: '', phone: '', base: 'Начальный', message: '' });
      setErrors({});
      if (onSubmitted) onSubmitted(record);
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <div className="cyber-card rounded-xl p-6 text-center space-y-4">
        <div
          style={{ backgroundColor: 'var(--status-ok-soft)', color: 'var(--status-ok)' }}
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
        >
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Заявка {created.id} принята!
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          Команда CyberSec Hub свяжется с вами по номеру{' '}
          <span className="font-mono font-semibold text-[var(--accent)]">{created.phone}</span>.
        </p>
        <button
          type="button"
          onClick={() => setCreated(null)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Отправить новую заявку</span>
        </button>
      </div>
    );
  }

  return (
    <div className="cyber-card rounded-xl p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
        Обратная связь и запись на практикум
      </h2>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Оставьте контакты для консультации или участия в открытых воркшопах по кибербезопасности.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="apply-name" className="block text-xs font-medium text-[var(--text-secondary)]">
            Ваше имя *
          </label>
          <input
            id="apply-name"
            type="text"
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder="Например: Токтосунов Бекжан"
            style={errors.fullName ? { borderColor: 'var(--status-danger)' } : undefined}
            className="cyber-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-sm"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-[var(--status-danger)]">{errors.fullName}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="apply-phone" className="block text-xs font-medium text-[var(--text-secondary)]">
              Телефон (+996) *
            </label>
            <input
              id="apply-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', formatPhone(e.target.value))}
              placeholder="+996 (700) 12-34-56"
              style={errors.phone ? { borderColor: 'var(--status-danger)' } : undefined}
              className="cyber-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 font-mono text-sm"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-[var(--status-danger)]">{errors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="apply-base" className="block text-xs font-medium text-[var(--text-secondary)]">
              Текущий уровень *
            </label>
            <select
              id="apply-base"
              value={form.base}
              onChange={(e) => updateField('base', e.target.value)}
              className="cyber-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-sm"
            >
              <option value="Начальный">Начальный (с нуля)</option>
              <option value="Средний">Средний (Linux / сети)</option>
              <option value="Продвинутый">Продвинутый (CTF / AppSec)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="apply-msg" className="block text-xs font-medium text-[var(--text-secondary)]">
            Вопрос или комментарий *
          </label>
          <textarea
            id="apply-msg"
            rows={3}
            value={form.message}
            onChange={(e) => updateField('message', e.target.value)}
            placeholder="Напишите, какие темы или воркшопы вас интересуют..."
            style={errors.message ? { borderColor: 'var(--status-danger)' } : undefined}
            className="cyber-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-sm"
          />
          {errors.message && (
            <p className="mt-1 text-xs text-[var(--status-danger)]">{errors.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Отправка...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Отправить сообщение</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
