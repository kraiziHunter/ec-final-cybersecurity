import { useEffect, useState } from 'react';
import { RefreshCw, Terminal } from 'lucide-react';

const SCAN_LINES = [
  { text: '$ net-probe --perimeter cyberlab.org --tls --ports', strong: true },
  { text: '[OK] Resolving edge node 10.24.0.1 (Bishkek Node)', strong: false },
  { text: '[OK] TLS 1.3 handshake verified · TLS_AES_256_GCM_SHA384', strong: false },
  { text: '[OK] Firewall policy: 443/tcp OPEN, 22/tcp BASTION-ONLY', strong: false },
  { text: '[WARN] Blocked 14 SSH brute-force probes from 185.220.101.44', strong: true },
  { text: '[OK] Cyber Lab Sandbox: 5/5 browser modules ready (0 leaks)', strong: false },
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
      <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--text-primary)]" />
          <span>soc@bishkek-campus:~</span>
        </div>
        <button
          type="button"
          onClick={() => setVisibleCount(1)}
          title="Повторить проверку"
          className="btn-secondary inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          <span>re-scan</span>
        </button>
      </div>

      <div className="min-h-[210px] space-y-2 bg-[var(--bg-primary)] p-4 font-mono text-xs leading-relaxed">
        {SCAN_LINES.slice(0, visibleCount).map((line, idx) => (
          <div
            key={idx}
            className={
              line.strong
                ? 'font-semibold text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }
          >
            {line.text}
          </div>
        ))}
        <div className="flex items-center gap-1 text-[var(--text-primary)]">
          <span>$</span>
          <span className="h-4 w-2 animate-pulse bg-[var(--text-primary)]" />
        </div>
      </div>
    </div>
  );
}
