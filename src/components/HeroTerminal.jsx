import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Terminal } from 'lucide-react';
import { fetchLiveCveFeed } from '../services/contentService';

const SCAN_LINES = [
  { text: '$ net-probe --perimeter cyberlab.org --tls --ports', strong: true },
  { text: '[OK] Resolving edge node 10.24.0.1 (Bishkek Node)', strong: false },
  { text: '[OK] TLS 1.3 handshake verified · TLS_AES_256_GCM_SHA384', strong: false },
  { text: '[OK] Firewall policy: 443/tcp OPEN, 22/tcp BASTION-ONLY', strong: false },
  { text: '[WARN] Blocked 14 SSH brute-force probes from 185.220.101.44', strong: true },
  { text: '[OK] Cyber Lab Sandbox: 6/6 browser modules ready (0 leaks)', strong: false },
];

const VIRTUAL_FILES = {
  'README.txt': [
    'CyberSec Hub & Lab — интерактивный терминал SOC.',
    'Попробуйте команды: help, scan <domain>, hash <text>, b64 <text>, cve, cat .secret_note',
  ],
  'perimeter.conf': [
    'EDGE_NODE=10.24.0.1/24',
    'TLS_MIN_VERSION=1.3',
    'ALLOW_PORTS=443/tcp',
    'BASTION_ONLY=22/tcp (10.24.0.0/24)',
    'DEFAULT_POLICY=DROP',
  ],
  'lab_tools.txt': [
    '1. PasswordLab (HIBP k-Anonymity + Passphrase)',
    '2. PhishingQuiz (6 кейсов социальной инженерии)',
    '3. UrlInspector (Punycode + Open Redirect + очистка UTM)',
    '4. CryptoToolkit (AES-GCM, File SHA-256, JWT HS256, ROT13/Hex)',
    '5. LiveCveFeed (CVE радар + NVD)',
    '6. NetworkLab (CIDR калькулятор + тренажёр Firewall)',
  ],
  '.secret_note': [
    '[EASTER EGG] Отличный навык разведки (ls -a)!',
    'Подсказка для CTF-арены (/projects): проверьте ROT13 и Hex в Cyber Lab.',
    'Бонусный токен оператора: CYBER-OPS-BISHKEK-2026',
  ],
};

const QUICK_COMMANDS = ['help', 'ls', 'cve', 'hash cyberlab', 'scan github.com'];
const AVAILABLE_COMMANDS = ['help', 'scan', 'hash', 'b64', 'cve', 'whoami', 'ls', 'cat', 'clear', 're-scan'];

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const buf = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function encodeBase64Utf8(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function decodeBase64Utf8(b64) {
  const bin = atob(b64.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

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
  const [showBootLines, setShowBootLines] = useState(true);
  const [outputLines, setOutputLines] = useState([]);
  const [commandInput, setCommandInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [running, setRunning] = useState(false);

  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const originalsRef = useRef(new WeakMap());
  const timersRef = useRef(new Map());
  const lastTickRef = useRef(0);

  const isDone = !showBootLines || lineIndex >= SCAN_LINES.length;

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

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [outputLines, lineIndex]);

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
    if (e.target && e.target.tagName === 'INPUT') return;

    const now = performance.now();
    if (now - lastTickRef.current < 85) return;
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
    setShowBootLines(true);
    setOutputLines([]);
    setCommandInput('');
    setLineIndex(0);
    setCharIndex(0);
  };

  const executeCommand = async (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed || running) return;

    restoreAll();
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryCursor(-1);
    setCommandInput('');

    const [rawName, ...rest] = trimmed.split(/\s+/);
    const cmd = rawName.toLowerCase();
    const argStr = rest.join(' ');

    if (cmd === 'clear') {
      setShowBootLines(false);
      setOutputLines([]);
      return;
    }

    if (cmd === 're-scan' || cmd === 'rescan') {
      handleRescan();
      return;
    }

    const promptEntry = { text: `$ ${trimmed}`, strong: true };
    const pushLines = (entries) => {
      setOutputLines((prev) => [...prev.slice(-40), promptEntry, ...entries]);
    };

    if (cmd === 'help') {
      pushLines([
        { text: 'Доступные команды терминала:', strong: true },
        { text: '  help             — список команд', strong: false },
        { text: '  scan [domain]    — симуляция проверки периметра и TLS', strong: false },
        { text: '  hash <text>      — вычислить SHA-256 через Web Crypto API', strong: false },
        { text: '  b64 [-d] <text>  — кодировать / декодировать Base64', strong: false },
        { text: '  cve              — загрузить 3 свежие уязвимости CVE', strong: false },
        { text: '  ls [-a] / cat    — просмотр файлов виртуального стенда', strong: false },
        { text: '  whoami / clear   — профиль оператора / очистить экран', strong: false },
      ]);
      return;
    }

    if (cmd === 'whoami') {
      pushLines([
        { text: 'operator@cybersec-hub · role: SOC Analyst L1 · node: bishkek-campus', strong: false },
        { text: 'sandbox: browser Web Crypto API (0 server leaks)', strong: false },
      ]);
      return;
    }

    if (cmd === 'ls') {
      const showHidden = rest.includes('-a') || rest.includes('-la') || rest.includes('-al');
      const names = Object.keys(VIRTUAL_FILES).filter((name) => showHidden || !name.startsWith('.'));
      pushLines([
        { text: names.join('   '), strong: false },
        ...(showHidden
          ? []
          : [{ text: 'Подсказка: попробуйте "ls -a" чтобы увидеть скрытые файлы.', strong: false }]),
      ]);
      return;
    }

    if (cmd === 'cat') {
      const fileName = rest[0];
      if (!fileName) {
        pushLines([{ text: 'Использование: cat <имя_файла> (например, cat README.txt)', strong: false }]);
        return;
      }
      const content = VIRTUAL_FILES[fileName];
      if (!content) {
        pushLines([{ text: `cat: ${fileName}: файл не найден (выполните ls -a)`, strong: false }]);
        return;
      }
      pushLines(content.map((line, i) => ({ text: line, strong: i === 0 && fileName === '.secret_note' })));
      return;
    }

    if (cmd === 'scan') {
      const target = (rest[0] || 'cyberlab.org').replace(/[^a-zA-Z0-9.-]/g, '') || 'cyberlab.org';
      pushLines([
        { text: `[SCAN] Target: ${target} · TLS 1.3 · HTTP/2`, strong: false },
        { text: '[OK] 443/tcp OPEN (HTTPS) · HSTS enabled · X-Frame-Options: DENY', strong: false },
        { text: '[OK] 22/tcp FILTERED (bastion-only) · 80/tcp -> 301 HTTPS', strong: false },
        { text: '[DONE] Критических открытых портов не обнаружено.', strong: true },
      ]);
      return;
    }

    if (cmd === 'hash') {
      if (!argStr) {
        pushLines([{ text: 'Использование: hash <текст> (например, hash cyberlab)', strong: false }]);
        return;
      }
      setRunning(true);
      try {
        const digest = await sha256Hex(argStr);
        pushLines([
          { text: `SHA-256("${argStr}"):`, strong: false },
          { text: digest, strong: true },
        ]);
      } finally {
        setRunning(false);
      }
      return;
    }

    if (cmd === 'b64') {
      const isDecode = rest[0] === '-d' || rest[0] === '--decode';
      const payload = isDecode ? rest.slice(1).join(' ') : argStr;
      if (!payload) {
        pushLines([
          { text: 'Использование: b64 <текст> или b64 -d <base64>', strong: false },
        ]);
        return;
      }
      try {
        const out = isDecode ? decodeBase64Utf8(payload) : encodeBase64Utf8(payload);
        pushLines([
          { text: isDecode ? `Base64 → UTF-8:` : `UTF-8 → Base64:`, strong: false },
          { text: out, strong: true },
        ]);
      } catch {
        pushLines([{ text: '[ERR] Некорректная Base64-строка для декодирования.', strong: false }]);
      }
      return;
    }

    if (cmd === 'cve') {
      setRunning(true);
      try {
        const res = await fetchLiveCveFeed(3);
        const rows = res.items.map((item) => {
          const cleanSummary = String(item.summary || '')
            .trim()
            .slice(0, 72)
            .replace(/\.+$/, '');
          return {
            text: `• ${item.id} [CVSS ${(Number.isFinite(item.cvss) ? item.cvss : 7.5).toFixed(1)}] — ${cleanSummary}…`,
            strong: false,
          };
        });
        pushLines([
          {
            text: `[CVE FEED · ${res.source === 'live' ? 'LIVE cve.circl.lu' : 'LOCAL CACHE'}]`,
            strong: true,
          },
          ...rows,
        ]);
      } finally {
        setRunning(false);
      }
      return;
    }

    pushLines([
      {
        text: `bash: ${cmd}: команда не найдена. Введите "help" для списка команд.`,
        strong: false,
      },
    ]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const next = Math.min(historyCursor + 1, cmdHistory.length - 1);
      setHistoryCursor(next);
      setCommandInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setCommandInput('');
      } else {
        const next = historyCursor - 1;
        setHistoryCursor(next);
        setCommandInput(cmdHistory[next]);
      }
    } else if (e.key === 'Tab') {
      const val = commandInput.trim().toLowerCase();
      if (!val || val.includes(' ')) return;
      const match = AVAILABLE_COMMANDS.find((c) => c.startsWith(val));
      if (match) {
        e.preventDefault();
        setCommandInput(match);
      }
    }
  };

  return (
    <div className="cyber-card overflow-hidden rounded-xl">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--text-primary)]" />
          <span>soc@bishkek-campus:~</span>
          {isDone && (
            <span className="hidden rounded border border-[var(--border-color)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] sm:inline">
              interactive
            </span>
          )}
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
        onClick={() => isDone && inputRef.current?.focus()}
        onMouseMove={handleMouseMove}
        onMouseLeave={restoreAll}
        className="max-h-[270px] min-h-[215px] overflow-y-auto space-y-1.5 bg-[var(--bg-primary)] p-4 font-mono text-xs leading-relaxed cursor-text"
      >
        {showBootLines &&
          SCAN_LINES.slice(0, lineIndex).map((line, idx) => (
            <div
              key={`boot-${idx}`}
              className={
                line.strong
                  ? 'font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]'
              }
            >
              {line.text}
            </div>
          ))}

        {showBootLines && !isDone ? (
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
          <>
            {outputLines.map((line, idx) => (
              <div
                key={`out-${idx}`}
                className={
                  line.strong
                    ? 'font-semibold text-[var(--text-primary)] break-all'
                    : 'text-[var(--text-secondary)] break-all whitespace-pre-wrap'
                }
              >
                {line.text}
              </div>
            ))}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeCommand(commandInput);
              }}
              className="flex items-center gap-1.5 pt-1 text-[var(--text-primary)]"
            >
              <span className="shrink-0 font-bold">$</span>
              <input
                ref={inputRef}
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={running}
                aria-label="Ввод команды терминала"
                placeholder={running ? 'выполнение...' : 'введите help, hash, cve, ls...'}
                autoComplete="off"
                spellCheck="false"
                className="w-full bg-transparent font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </form>
          </>
        )}
      </div>

      {/* Быстрые команды в 1 клик */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 font-mono text-[10px]">
        <span className="text-[var(--text-muted)]">Команды:</span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            disabled={!isDone || running}
            onClick={() => executeCommand(cmd)}
            className="btn-secondary rounded px-2 py-0.5 text-[10px] font-medium disabled:opacity-40 cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
