import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin } from 'lucide-react';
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
        <span
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderColor: 'var(--accent)',
          }}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold"
        >
          <MapPin className="h-3.5 w-3.5" />
          КОНТАКТЫ И ОБРАТНАЯ СВЯЗЬ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Связаться с командой CyberSec Hub
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Оставьте заявку на участие в открытых воркшопах или задайте вопрос по программе.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="cyber-card space-y-4 rounded-xl p-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Контактные данные
            </h2>
            <div className="space-y-3 text-xs text-[var(--text-secondary)]">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Локация</div>
                  <div>г. Бишкек · Онлайн-лаборатория и воркшопы</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-indigo)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Email</div>
                  <a
                    href="mailto:security@cyberlab.org"
                    className="font-mono text-[var(--accent)] hover:underline"
                  >
                    security@cyberlab.org
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warn)]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">Время ответа</div>
                  <div>Пн–Пт: 09:00 – 18:00</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <ApplyForm onSubmitted={handleNewApplication} />

          {applications.length > 0 && (
            <div className="cyber-card space-y-3 rounded-xl p-5">
              <div className="font-mono text-xs font-semibold text-[var(--accent)]">
                ИСТОРИЯ ОТПРАВЛЕННЫХ ОБРАЩЕНИЙ ({applications.length})
              </div>
              <div className="space-y-2">
                {applications.slice(0, 3).map((app) => (
                  <div key={app.id} className="cyber-soft rounded-lg p-3 font-mono text-xs">
                    <div className="flex items-center justify-between text-[var(--status-ok)]">
                      <span>{app.id}</span>
                      <span>{app.base}</span>
                    </div>
                    <div className="mt-1 font-semibold text-[var(--text-primary)]">
                      {app.fullName}
                    </div>
                    <div className="mt-0.5 text-[var(--text-secondary)]">{app.message}</div>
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
