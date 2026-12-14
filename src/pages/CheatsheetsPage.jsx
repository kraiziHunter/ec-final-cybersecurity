import { useMemo, useState } from 'react';
import { BookMarked, Check, Copy, Search, Server, Terminal } from 'lucide-react';
import {
  LINUX_KALI_COMMANDS,
  PORTS_AND_PROTOCOLS,
  SECURITY_GLOSSARY,
} from '../data/cheatsheets';

export default function CheatsheetsPage() {
  const [activeTab, setActiveTab] = useState('commands');
  const [copiedCmd, setCopiedCmd] = useState('');
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const handleCopy = async (cmd) => {
    await navigator.clipboard?.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(''), 1400);
  };

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return SECURITY_GLOSSARY;
    return SECURITY_GLOSSARY.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-color)] pb-5">
        <div className="cyber-soft inline-flex items-center gap-2 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          <BookMarked className="h-3.5 w-3.5" />
          <span>СПРАВОЧНИК СТУДЕНТА // LINUX · ПОРТЫ · ГЛОССАРИЙ</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Шпаргалки и справочник по кибербезопасности
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[var(--text-secondary)]">
          Быстрый доступ к основным командам Linux/Kali, таблице портов с рисками и словарю
          ключевых терминов ИБ.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        {[
          { id: 'commands', label: '1. Команды Linux / Kali', icon: Terminal },
          { id: 'ports', label: '2. Порты и протоколы', icon: Server },
          { id: 'glossary', label: '3. Глоссарий ИБ', icon: Search },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 font-mono text-xs font-semibold cursor-pointer ${
                active ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'commands' && (
        <div className="grid gap-5 md:grid-cols-3">
          {LINUX_KALI_COMMANDS.map((group) => (
            <div key={group.group} className="cyber-card rounded-xl p-5 space-y-3">
              <h2 className="border-b border-[var(--border-color)] pb-2 font-display text-base font-bold text-[var(--text-primary)]">
                {group.group}
              </h2>
              <div className="space-y-2.5">
                {group.items.map((item) => (
                  <div key={item.cmd} className="cyber-soft rounded-lg p-3 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <code className="font-mono text-xs font-semibold text-[var(--text-primary)] break-all">
                        {item.cmd}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.cmd)}
                        aria-label={`Скопировать ${item.cmd}`}
                        className="btn-secondary shrink-0 rounded p-1 cursor-pointer"
                      >
                        {copiedCmd === item.cmd ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'ports' && (
        <div className="cyber-card overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] font-mono text-[11px] uppercase text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Порт</th>
                  <th className="px-4 py-3">Протокол</th>
                  <th className="px-4 py-3">Сервис</th>
                  <th className="px-4 py-3">Уровень риска</th>
                  <th className="px-4 py-3">Уязвимости и рекомендации</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {PORTS_AND_PROTOCOLS.map((row) => (
                  <tr key={row.port} className="hover:bg-[var(--bg-secondary)]">
                    <td className="px-4 py-3 font-mono font-bold text-[var(--text-primary)]">
                      {row.port}
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--text-secondary)]">
                      {row.proto}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--text-primary)]">
                      {row.service}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      <span
                        style={
                          row.risk === 'Критический'
                            ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                            : undefined
                        }
                        className="rounded border border-[var(--border-color)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-primary)]"
                      >
                        {row.risk}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Поиск термина (SQLi, SIEM, Zero-Day...)"
              className="cyber-input w-full rounded-lg py-2.5 pr-3 pl-9 font-mono text-xs"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGlossary.map((item) => (
              <div key={item.term} className="cyber-card rounded-xl p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {item.term}
                  </span>
                  <span className="cyber-soft rounded px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.definition}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
