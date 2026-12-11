import { useState } from 'react';
import { Globe, KeyRound, Lock, MailWarning, ShieldAlert, Terminal } from 'lucide-react';
import CryptoToolkit from '../components/CryptoToolkit';
import HygieneCards from '../components/HygieneCards';
import LiveCveFeed from '../components/LiveCveFeed';
import PasswordLab from '../components/PasswordLab';
import PhishingQuiz from '../components/PhishingQuiz';
import UrlInspector from '../components/UrlInspector';

const LAB_TABS = [
  { id: 'password', label: '1. Пароли', icon: KeyRound },
  { id: 'phishing', label: '2. Фишинг-квиз', icon: MailWarning },
  { id: 'url', label: '3. URL-анализатор', icon: Globe },
  { id: 'crypto', label: '4. Крипто-песочница', icon: Lock },
  { id: 'cve', label: '5. Радар CVE', icon: ShieldAlert },
];

export default function CyberLabPage({
  studiedIds = [],
  onToggleStudied,
  onPasswordChecked,
  onCryptoUsed,
  onQuizCompleted,
}) {
  const [activeTool, setActiveTool] = useState('password');

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderColor: 'var(--accent)',
          }}
          className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold"
        >
          <Terminal className="h-3.5 w-3.5" />
          <span>CYBER SECURITY HUB &amp; LAB // 5 ИНСТРУМЕНТОВ</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Открытая лаборатория безопасности и «Безопасность для всех»
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[var(--text-secondary)]">
          Практические инструменты кибергигиены: работают локально в вашем браузере через Web
          Crypto API или обращаются к открытым базам уязвимостей без серверов и ключей.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Инструменты Cyber Lab">
        {LAB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTool(tab.id)}
              style={
                active
                  ? {
                      borderColor: 'var(--accent)',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }
                  : undefined
              }
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div>
        {activeTool === 'password' && <PasswordLab onPasswordChecked={onPasswordChecked} />}
        {activeTool === 'phishing' && <PhishingQuiz onQuizCompleted={onQuizCompleted} />}
        {activeTool === 'url' && <UrlInspector />}
        {activeTool === 'crypto' && <CryptoToolkit onCryptoUsed={onCryptoUsed} />}
        {activeTool === 'cve' && <LiveCveFeed limit={6} />}
      </div>

      <section className="border-t border-[var(--border-subtle)] pt-8">
        <HygieneCards studiedIds={studiedIds} onToggleStudied={onToggleStudied} />
      </section>
    </div>
  );
}
