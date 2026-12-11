import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Terminal } from 'lucide-react';

const SCAN_LINES = [
  { text: '$ net-probe --perimeter cyberlab.org --tls --ports', strong: true },
  { text: '[OK] Resolving edge node 10.24.0.1 (Bishkek Node)', strong: false },
  { text: '[OK] TLS 1.3 handshake verified · TLS_AES_256_GCM_SHA384', strong: false },
  { text: '[OK] Firewall policy: 443/tcp OPEN, 22/tcp BASTION-ONLY', strong: false },
  { text: '[WARN] Blocked 14 SSH brute-force probes from 185.220.101.44', strong: true },
  { text: '[OK] Cyber Lab Sandbox: 5/5 browser modules ready (0 leaks)', strong: false },
];

function getCaretInfo(x, y) {
  if (document.caretRangeFromPoint) {
    const range = document.caretRangeFromPoint(x, y);
    if (range && range.startContainer?.nodeType === Node.TEXT_NODE) {
      return { node: range.startContainer, offset: range.startOffset };
    }
  }
  if (document.caretPositionFromPoint) {
    const pos = document.caretPositionFromPoint(x, y);
    if (pos && pos.offsetNode?.nodeType === Node.TEXT_NODE) {
      return { node: pos.offsetNode, offset: pos.offset };
    }
  }
  return null;
}

function distToRect(x, y, rect) {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

export default function HeroTerminal() {
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const bodyRef = useRef(null);
  const originalsRef = useRef(new WeakMap());
  const timersRef = useRef(new Map());
  const lastTickRef = useRef(0);

  const isDone = lineIndex >= SCAN_LINES.length;

  useEffect(() => {
    if (isDone) return undefined;

    const currentLine = SCAN_LINES[lineIndex].text;
    const isEndOfLine = charIndex >= currentLine.length;

    const delay = isEndOfLine ? 220 : lineIndex === 0 ? 22 : 14;
    const timer = setTimeout(() => {
      if (isEndOfLine) {
        setLineIndex((prev) => prev + 1);
        setCharIndex(0);
      } else {
        setCharIndex((prev) => prev + 1);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [lineIndex, charIndex, isDone]);

  const restoreAll = () => {
    timersRef.current.forEach((timer, node) => {
      clearTimeout(timer);
      if (originalsRef.current.has(node) && node.isConnected) {
        node.nodeValue = originalsRef.current.get(node);
      }
    });
    timersRef.current.clear();
  };

  useEffect(() => () => restoreAll(), []);

  const handleMouseMove = (e) => {
    if (!isDone || !bodyRef.current) return;

    const now = performance.now();
    if (now - lastTickRef.current < 55) return;
    lastTickRef.current = now;

    const caret = getCaretInfo(e.clientX, e.clientY);
    if (!caret) return;

    const { node, offset } = caret;
    if (!node || !node.isConnected || !bodyRef.current.contains(node)) return;

    if (!originalsRef.current.has(node)) {
      originalsRef.current.set(node, node.nodeValue || '');
    }
    const originalText = originalsRef.current.get(node);
    if (!originalText || originalText.trim().length < 2) return;

    const start = Math.max(0, offset - 4);
    const end = Math.min(originalText.length, offset + 4);
    const nearIndices = [];
    const measureRange = document.createRange();

    for (let i = start; i < end; i += 1) {
      if (/\s/.test(originalText[i])) continue;
      try {
        measureRange.setStart(node, i);
        measureRange.setEnd(node, i + 1);
        const rect = measureRange.getBoundingClientRect();
        if (rect.width > 0 && distToRect(e.clientX, e.clientY, rect) <= 10) {
          nearIndices.push(i);
        }
      } catch {
        // Ignore range errors
      }
    }

    if (nearIndices.length === 0) return;

    const chars = originalText.split('');
    const idx = nearIndices[0];
    let swapIdx = nearIndices.length > 1 ? nearIndices[nearIndices.length - 1] : -1;
    if (swapIdx === -1 || swapIdx === idx) {
      if (idx + 1 < chars.length && !/\s/.test(chars[idx + 1])) {
        swapIdx = idx + 1;
      } else if (idx - 1 >= 0 && !/\s/.test(chars[idx - 1])) {
        swapIdx = idx - 1;
      }
    }

    if (swapIdx === -1 || swapIdx === idx) return;

    const tmp = chars[idx];
    chars[idx] = chars[swapIdx];
    chars[swapIdx] = tmp;

    node.nodeValue = chars.join('');

    const prevTimer = timersRef.current.get(node);
    if (prevTimer) clearTimeout(prevTimer);
    timersRef.current.set(
      node,
      setTimeout(() => {
        if (originalsRef.current.has(node) && node.isConnected) {
          node.nodeValue = originalsRef.current.get(node);
        }
        timersRef.current.delete(node);
      }, 260)
    );
  };

  const handleRescan = () => {
    restoreAll();
    originalsRef.current = new WeakMap();
    setLineIndex(0);
    setCharIndex(0);
  };

  return (
    <div className="cyber-card overflow-hidden rounded-xl">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--text-primary)]" />
          <span>soc@bishkek-campus:~</span>
        </div>
        <button
          type="button"
          onClick={handleRescan}
          title="Повторить проверку"
          className="btn-secondary inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          <span>re-scan</span>
        </button>
      </div>

      <div
        ref={bodyRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={restoreAll}
        className="min-h-[210px] space-y-2 bg-[var(--bg-primary)] p-4 font-mono text-xs leading-relaxed"
      >
        {SCAN_LINES.slice(0, lineIndex).map((line, idx) => (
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

        {!isDone ? (
          <div
            className={
              SCAN_LINES[lineIndex].strong
                ? 'font-semibold text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }
          >
            <span>{SCAN_LINES[lineIndex].text.slice(0, charIndex)}</span>
            <span className="ml-0.5 inline-block h-3.5 w-2 translate-y-0.5 animate-pulse bg-[var(--text-primary)]" />
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[var(--text-primary)]">
            <span>$</span>
            <span className="h-4 w-2 animate-pulse bg-[var(--text-primary)]" />
          </div>
        )}
      </div>
    </div>
  );
}
