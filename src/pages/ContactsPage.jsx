import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import ContactForm from '../components/ContactForm';
import { inquiryService } from '../services/inquiryService';

export default function ContactsPage() {
  const [recentQuestions, setRecentQuestions] = useState([]);

  useEffect(() => {
    inquiryService.getQuestions().then(setRecentQuestions);
  }, []);

  const handleSubmitted = (created) => {
    setRecentQuestions((prev) => [created, ...prev]);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <span className="rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
          Приёмная комиссия
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111827] sm:text-4xl">
          Контакты и поступление
        </h1>
        <p className="mt-2 text-base text-[#4B5563]">
          Приходите на экскурсию по лабораториям колледжа или задайте вопрос онлайн.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* TODO: заменить на реальные данные колледжа */}
          <div className="card-elevated space-y-4 rounded-xl p-6">
            <h2 className="font-display text-lg font-bold text-[#111827]">Как нас найти</h2>
            <div className="space-y-3 text-sm text-[#4B5563]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>г. Бишкек, ул. Примерная, 12, корпус Б (кабинет приёмной комиссии 104)</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#0F766E]" />
                <span className="font-mono text-[#111827]">+996 (312) 00-00-00</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#0F766E]" />
                <span className="font-mono text-[#111827]">cyber@eng-college.edu.kg</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#0F766E]" />
                <span>Пн–Пт: 09:00 – 17:30, Сб: 10:00 – 14:00</span>
              </div>
            </div>
          </div>

          {/* Карта кампуса (заглушка под реальный embed) */}
          <div className="card-elevated overflow-hidden rounded-xl">
            <div className="flex h-56 flex-col items-center justify-center bg-[#EDF1F5] p-6 text-center">
              <MapPin className="h-8 w-8 text-[#1E3A5F]" />
              <div className="mt-2 font-display text-base font-bold text-[#111827]">
                Инженерный колледж · г. Бишкек
              </div>
              <p className="mt-1 text-xs text-[#4B5563]">
                {/* TODO: заменить на реальный iframe карты 2GIS или Google Maps */}
                Интерактивная карта кампуса (ул. Примерная, 12)
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <ContactForm onSubmitted={handleSubmitted} />

          {recentQuestions.length > 0 && (
            <div className="card-elevated rounded-xl p-5">
              <h3 className="font-display text-sm font-bold text-[#1E3A5F]">
                Ваши отправленные обращения ({recentQuestions.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {recentQuestions.slice(0, 3).map((q) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-[#E2E6EC] bg-[#F6F7F9] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-[#0F766E]">
                      <span>{q.id}</span>
                      <span>{q.topic}</span>
                    </div>
                    <div className="mt-1 font-medium text-[#111827]">{q.message}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
