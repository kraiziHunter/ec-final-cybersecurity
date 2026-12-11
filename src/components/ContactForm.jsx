import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { inquiryService } from '../services/inquiryService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[0-9\s()-]{9,18}$/;

const INITIAL_FORM = {
  name: '',
  contact: '',
  topic: 'Поступление и документы',
  message: '',
};

export default function ContactForm({ onSubmitted }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const validate = (values) => {
    const errs = {};
    if (!values.name.trim() || values.name.trim().length < 2) {
      errs.name = 'Введите ваше имя (минимум 2 символа).';
    }
    const contact = values.contact.trim();
    if (!EMAIL_REGEX.test(contact) && !PHONE_REGEX.test(contact)) {
      errs.contact = 'Укажите корректный email или номер телефона (например, +996 700 123 456).';
    }
    if (!values.message.trim() || values.message.trim().length < 10) {
      errs.message = 'Опишите ваш вопрос подробнее (минимум 10 символов).';
    }
    return errs;
  };

  const handleChange = (field, value) => {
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
      const created = await inquiryService.submitQuestion({
        name: form.name.trim(),
        contact: form.contact.trim(),
        topic: form.topic,
        message: form.message.trim(),
      });
      setSubmittedRecord(created);
      setForm(INITIAL_FORM);
      setErrors({});
      if (onSubmitted) onSubmitted(created);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card-elevated rounded-xl p-6">
      <h2 className="font-display text-xl font-bold text-[#111827]">
        Задать вопрос приёмной комиссии
      </h2>
      <p className="mt-1 text-sm text-[#4B5563]">
        Оставьте контакты, и куратор направления «Кибербезопасность» ответит в течение рабочего дня.
      </p>

      {submittedRecord && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-sm text-[#15803D]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <div className="font-semibold">Обращение № {submittedRecord.id} принято!</div>
            <div className="text-xs text-[#111827]">
              Мы свяжемся с вами по указанному контакту: {submittedRecord.contact}.
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-[#111827]">
            Ваше имя *
          </label>
          <input
            id="contact-name"
            type="text"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Например: Алина Касымова"
            className={`mt-1.5 w-full rounded-lg border bg-[#F6F7F9] px-3.5 py-2.5 text-sm text-[#111827] focus:bg-[#FFFFFF] focus:outline-none ${
              errors.name ? 'border-[#DC2626]' : 'border-[#E2E6EC] focus:border-[#0F766E]'
            }`}
          />
          {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-info" className="block text-sm font-medium text-[#111827]">
              Email или телефон *
            </label>
            <input
              id="contact-info"
              type="text"
              value={form.contact}
              onChange={(e) => handleChange('contact', e.target.value)}
              placeholder="+996 700 123 456 или email"
              className={`mt-1.5 w-full rounded-lg border bg-[#F6F7F9] px-3.5 py-2.5 text-sm text-[#111827] focus:bg-[#FFFFFF] focus:outline-none ${
                errors.contact ? 'border-[#DC2626]' : 'border-[#E2E6EC] focus:border-[#0F766E]'
              }`}
            />
            {errors.contact && <p className="mt-1 text-xs text-[#DC2626]">{errors.contact}</p>}
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-sm font-medium text-[#111827]">
              Тема обращения
            </label>
            <select
              id="contact-topic"
              value={form.topic}
              onChange={(e) => handleChange('topic', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E2E6EC] bg-[#F6F7F9] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none"
            >
              <option>Поступление и документы</option>
              <option>Учебный план и практика</option>
              <option>День открытых дверей</option>
              <option>Стажировки и партнёрство</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-medium text-[#111827]">
            Ваш вопрос *
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={form.message}
            onChange={(e) => handleChange('message', e.target.value)}
            placeholder="Напишите, что вас интересует..."
            className={`mt-1.5 w-full rounded-lg border bg-[#F6F7F9] px-3.5 py-2.5 text-sm text-[#111827] focus:bg-[#FFFFFF] focus:outline-none ${
              errors.message ? 'border-[#DC2626]' : 'border-[#E2E6EC] focus:border-[#0F766E]'
            }`}
          />
          {errors.message && <p className="mt-1 text-xs text-[#DC2626]">{errors.message}</p>}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D625B] disabled:opacity-60 cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span>{submitting ? 'Отправка...' : 'Отправить вопрос'}</span>
        </button>
      </form>
    </div>
  );
}
