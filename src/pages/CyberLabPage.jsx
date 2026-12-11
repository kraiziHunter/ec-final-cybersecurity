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

export default function CyberLabPage() {
  const [activeTool, setActiveTool] = useState('password');

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="border-b border-white/10 pb-5">
        <div className="inline-flex items-center gap-2 rounded-md border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2.5 py-1 font-mono text-[11px] text-[#06B6D4]">
          <Terminal className="h-3.5 w-3.5" />
          <span>CYBER SECURITY HUB &amp; LAB // 5 ИНСТРУМЕНТОВ</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
          Открытая лаборатория безопасности и «Безопасность для всех»
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[#9CA3AF]">
          Практические инструменты кибергигиены: работают локально в вашем браузере через Web
          Crypto API или обращаются к открытым базам уязвимостей без серверов и ключей.
        </p>
      </div>

      {/* Навигация по 5 инструментам */}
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
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                  : 'border-white/10 bg-[#111827] text-[#9CA3AF] hover:border-white/20 hover:text-[#F3F4F6]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Активный инструмент */}
      <div>
        {activeTool === 'password' && <PasswordLab />}
        {activeTool === 'phishing' && <PhishingQuiz />}
        {activeTool === 'url' && <UrlInspector />}
        {activeTool === 'crypto' && <CryptoToolkit />}
        {activeTool === 'cve' && <LiveCveFeed limit={6} />}
      </div>

      {/* Памятка «Базовая кибергигиена» */}
      <section className="border-t border-white/10 pt-8">
        <HygieneCards />
      </section>
    </div>
  );
}
