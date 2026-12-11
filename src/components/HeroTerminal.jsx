import { useEffect, useState } from 'react';
import { RefreshCw, Terminal } from 'lucide-react';

const SCAN_LINES = [
  { text: '$ ec-probe --perimeter college.edu.kg --tls --ports', tone: 'cmd' },
  { text: '[+] Resolving edge node 10.24.0.1 (Bishkek Campus)... OK', tone: 'ok' },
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
    <div className="cyber-card overflow-hidden rounded-xl shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0B0F17] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[#9CA3AF]">
          <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
          <span>ec-soc@bishkek-campus:~</span>
        </div>
        <button
          type="button"
          onClick={() => setVisibleCount(1)}
          title="Повторить проверку"
          className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#111827] px-2 py-0.5 font-mono text-[11px] text-[#9CA3AF] hover:border-[#10B981]/50 hover:text-[#10B981] cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          <span>re-scan</span>
        </button>
      </div>

      <div className="space-y-2 p-4 font-mono text-xs leading-relaxed min-h-[210px]">
        {SCAN_LINES.slice(0, visibleCount).map((line, idx) => (
          <div
            key={idx}
            className={
              line.tone === 'cmd'
                ? 'text-[#F3F4F6] font-semibold'
                : line.tone === 'warn'
                  ? 'text-[#F59E0B]'
                  : line.tone === 'info'
                    ? 'text-[#06B6D4]'
                    : 'text-[#10B981]'
            }
          >
            {line.text}
          </div>
        ))}
        <div className="flex items-center gap-1 text-[#10B981]">
          <span>$</span>
          <span className="h-4 w-2 animate-pulse bg-[#10B981]" />
        </div>
      </div>
    </div>
  );
}
