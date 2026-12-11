import { useEffect, useState } from 'react';
import { RefreshCw, Terminal } from 'lucide-react';

const SCAN_LINES = [
  { text: '$ net-probe --perimeter cyberlab.org --tls --ports', tone: 'cmd' },
  { text: '[+] Resolving edge node 10.24.0.1 (Bishkek Node)... OK', tone: 'ok' },
  { text: '[+] TLS 1.3 handshake verified · cipher TLS_AES_256_GCM_SHA384', tone: 'info' },
  { text: '[+] Firewall policy: 443/tcp OPEN, 22/tcp BASTION-ONLY', tone: 'ok' },
  { text: '[!] Blocked 14 SSH brute-force probes from 185.220.101.44', tone: 'warn' },
  { text: '[+] Cyber Lab Sandbox: 5/5 browser modules ready (0 leaks)', tone: 'ok' },
];

export default function HeroTerminal() {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    if (visibleCount >= SCAN_LINES.length) return;
    const timer = setTimeout(() => {
      setVisibleCount((prev) => prev + 1);
    }, 450);
    return () => clearTimeout(timer);
  }, [visibleCount]);

  return (
    <div className="cyber-card overflow-hidden rounded-xl">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>soc@bishkek-campus:~</span>
        </div>
        <button
          type="button"
          onClick={() => setVisibleCount(1)}
          title="Повторить проверку"
          className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          <span>re-scan</span>
        </button>
      </div>

      <div className="min-h-[210px] space-y-2 bg-[var(--bg-card)] p-4 font-mono text-xs leading-relaxed">
        {SCAN_LINES.slice(0, visibleCount).map((line, idx) => (
          <div
            key={idx}
            style={{
              color:
                line.tone === 'cmd'
                  ? 'var(--text-primary)'
                  : line.tone === 'warn'
                    ? 'var(--status-warn)'
                    : line.tone === 'info'
                      ? 'var(--accent)'
                      : 'var(--status-ok)',
            }}
            className={line.tone === 'cmd' ? 'font-semibold' : ''}
          >
            {line.text}
          </div>
        ))}
        <div className="flex items-center gap-1 text-[var(--accent)]">
          <span>$</span>
          <span className="h-4 w-2 animate-pulse bg-[var(--accent)]" />
        </div>
      </div>
    </div>
  );
}
