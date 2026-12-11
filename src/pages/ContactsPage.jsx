import { useEffect, useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin } from 'lucide-react';
import ApplyForm from '../components/ApplyForm';
import { getApplications } from '../services/applicationsService';

export default function ContactsPage() {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    getApplications().then(setApplications);
  }, []);

  const handleNewApplication = (record) => {
    setApplications((prev) => [record, ...prev]);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[11px] text-[#10B981]">
          <MapPin className="h-3.5 w-3.5" />
          КОНТАКТЫ И ПОСТУПЛЕНИЕ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
          Приёмная комиссия и онлайн-заявка
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Приходите в кампус E|C Engineering College или оставьте заявку через форму.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="cyber-card rounded-xl p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
              Контактные данные
            </h2>
            <div className="space-y-3 text-xs text-[#9CA3AF]">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <div>
                  <div className="font-semibold text-[#F3F4F6]">Адрес</div>
                  <div>г. Бишкек, ул. Сухэ-Батора, 23</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" />
                <div>
                  <div className="font-semibold text-[#F3F4F6]">Email</div>
                  <a
                    href="mailto:ITDepartment@college.edu.kg"
                    className="font-mono text-[#06B6D4] hover:underline"
                  >
                    ITDepartment@college.edu.kg
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <div>
                  <div className="font-semibold text-[#F3F4F6]">Часы работы приёмной комиссии</div>
                  <div>Пн–Пт: 09:00 – 18:00 · Сб: 10:00 – 15:00</div>
                </div>
              </div>
            </div>
          </div>

          {/* Виджет карты */}
          <div className="cyber-card rounded-xl p-5 space-y-3">
            <div className="font-mono text-xs text-[#06B6D4]">КАРТА ПРОЕЗДА</div>
            <div className="text-sm font-semibold text-[#F3F4F6]">
              E|C Engineering College · ул. Сухэ-Батора, 23
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://2gis.kg/bishkek/search/%D0%A1%D1%83%D1%85%D1%8D-%D0%91%D0%B0%D1%82%D0%BE%D1%80%D0%B0%2023"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-3.5 py-2 font-mono text-xs font-semibold text-[#0B0F17] hover:bg-[#059669]"
              >
                <span>Открыть в 2GIS</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://maps.google.com/?q=Bishkek+Sukhe-Batora+23"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0F17] px-3.5 py-2 font-mono text-xs font-semibold text-[#F3F4F6] hover:border-[#06B6D4]"
              >
                <span>Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <ApplyForm onSubmitted={handleNewApplication} />

          {applications.length > 0 && (
            <div className="cyber-card rounded-xl p-5 space-y-3">
              <div className="font-mono text-xs font-semibold text-[#06B6D4]">
                ИСТОРИЯ ОТПРАВЛЕННЫХ ЗАЯВОК ({applications.length})
              </div>
              <div className="space-y-2">
                {applications.slice(0, 3).map((app) => (
                  <div
                    key={app.id}
                    className="rounded-lg border border-white/10 bg-[#0B0F17] p-3 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between text-[#10B981]">
                      <span>{app.id}</span>
                      <span>{app.base}</span>
                    </div>
                    <div className="mt-1 text-[#F3F4F6]">{app.fullName}</div>
                    <div className="mt-0.5 text-[#9CA3AF]">{app.message}</div>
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
