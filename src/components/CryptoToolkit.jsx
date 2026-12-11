import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, KeyRound, Lock } from 'lucide-react';

async function digestHex(algo, text) {
  const bytes = new TextEncoder().encode(text);
  const buffer = await window.crypto.subtle.digest(algo, bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function decodeBase64UrlJson(segment) {
  const padded = segment
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(segment.length / 4) * 4, '=');
  const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzdHVkZW50XzAxIiwicm9sZSI6IkNZQkVSX0xBQiIsImV4cCI6MTkwMDAwMDAwMH0.demo_signature';

export default function CryptoToolkit({ onCryptoUsed }) {
  const [subTab, setSubTab] = useState('hash');
  const [hashInput, setHashInput] = useState('CyberSec Hub // Cyber Security');
  const [sha256, setSha256] = useState('');
  const [sha512, setSha512] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const [b64Mode, setB64Mode] = useState('encode');
  const [b64Input, setB64Input] = useState('Привет, Cyber Lab!');

  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);

  useEffect(() => {
    let active = true;
    Promise.all([digestHex('SHA-256', hashInput), digestHex('SHA-512', hashInput)]).then(
      ([h256, h512]) => {
        if (active) {
          setSha256(h256);
          setSha512(h512);
        }
      }
    );
    return () => {
      active = false;
    };
  }, [hashInput]);

  const b64Output = useMemo(() => {
    try {
      if (b64Mode === 'encode') {
        const bytes = new TextEncoder().encode(b64Input);
        let bin = '';
        bytes.forEach((b) => {
          bin += String.fromCharCode(b);
        });
        return btoa(bin);
      }
      const bin = atob(b64Input.trim());
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    } catch {
      return 'Ошибка декодирования: проверьте корректность Base64-строки.';
    }
  }, [b64Input, b64Mode]);

  const jwtParsed = useMemo(() => {
    const parts = jwtInput.trim().split('.');
    if (parts.length !== 3) {
      return { error: 'JWT должен состоять из 3 частей: header.payload.signature' };
    }
    try {
      const header = decodeBase64UrlJson(parts[0]);
      const payload = decodeBase64UrlJson(parts[1]);
      let expStatus = 'Поле exp отсутствует';
      let expValid = null;

      if (typeof payload.exp === 'number') {
        const nowSec = Math.floor(Date.now() / 1000);
        const expDate = new Date(payload.exp * 1000).toLocaleString('ru-RU');
        expValid = payload.exp > nowSec;
        expStatus = expValid ? `Активен до ${expDate}` : `Истёк (${expDate})`;
      }

      return { header, payload, expStatus, expValid };
    } catch {
      return { error: 'Не удалось декодировать JSON внутри JWT-токена.' };
    }
  }, [jwtInput]);

  const copyText = async (key, text) => {
    await navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    if (onCryptoUsed) onCryptoUsed();
    setTimeout(() => setCopiedKey(''), 1400);
  };

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
            <Lock className="h-4 w-4" />
            <span>Web Crypto API // Локальная крипто-песочница</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            SHA-256 / SHA-512, Base64 и JWT-инспектор
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {[
            { id: 'hash', label: 'SHA-256 / 512' },
            { id: 'base64', label: 'Base64' },
            { id: 'jwt', label: 'JWT-инспектор' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                if (onCryptoUsed) onCryptoUsed();
              }}
              style={
                subTab === t.id
                  ? {
                      borderColor: 'var(--accent)',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }
                  : undefined
              }
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'hash' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="hash-input" className="block text-xs text-[var(--text-secondary)]">
              Исходный текст (изменяйте символы для мгновенного пересчёта)
            </label>
            <input
              id="hash-input"
              type="text"
              value={hashInput}
              onChange={(e) => {
                setHashInput(e.target.value);
                if (onCryptoUsed) onCryptoUsed();
              }}
              className="cyber-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 font-mono text-xs"
            />
          </div>

          <div className="space-y-3">
            <div className="cyber-soft rounded-lg p-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-secondary)]">
                <span>SHA-256 (256 бит)</span>
                <button
                  type="button"
                  onClick={() => copyText('256', sha256)}
                  className="inline-flex items-center gap-1 hover:text-[var(--accent)] cursor-pointer"
                >
                  {copiedKey === '256' ? (
                    <Check className="h-3 w-3 text-[var(--status-ok)]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>Копия</span>
                </button>
              </div>
              <div className="mt-1.5 font-mono text-xs break-all text-[var(--status-ok)]">
                {sha256}
              </div>
            </div>

            <div className="cyber-soft rounded-lg p-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-secondary)]">
                <span>SHA-512 (512 бит)</span>
                <button
                  type="button"
                  onClick={() => copyText('512', sha512)}
                  className="inline-flex items-center gap-1 hover:text-[var(--accent)] cursor-pointer"
                >
                  {copiedKey === '512' ? (
                    <Check className="h-3 w-3 text-[var(--status-ok)]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>Копия</span>
                </button>
              </div>
              <div className="mt-1.5 font-mono text-xs break-all text-[var(--accent)]">
                {sha512}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'base64' && (
        <div className="space-y-4">
          <div className="flex gap-2 font-mono text-xs">
            <button
              type="button"
              onClick={() => setB64Mode('encode')}
              style={
                b64Mode === 'encode'
                  ? {
                      borderColor: 'var(--accent)',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }
                  : undefined
              }
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3 py-1.5 text-[var(--text-secondary)] cursor-pointer"
            >
              Кодировать (UTF-8 → Base64)
            </button>
            <button
              type="button"
              onClick={() => setB64Mode('decode')}
              style={
                b64Mode === 'decode'
                  ? {
                      borderColor: 'var(--accent)',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }
                  : undefined
              }
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3 py-1.5 text-[var(--text-secondary)] cursor-pointer"
            >
              Декодировать (Base64 → UTF-8)
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Входные данные</label>
              <textarea
                rows={4}
                value={b64Input}
                onChange={(e) => setB64Input(e.target.value)}
                className="cyber-input mt-1.5 w-full rounded-lg p-3 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Результат</label>
              <div className="cyber-soft mt-1.5 min-h-[106px] rounded-lg p-3 font-mono text-xs break-all text-[var(--status-ok)]">
                {b64Output}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'jwt' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="jwt-input" className="block text-xs text-[var(--text-secondary)]">
              Вставьте JWT-токен (декодируется локально в браузере)
            </label>
            <textarea
              id="jwt-input"
              rows={3}
              value={jwtInput}
              onChange={(e) => setJwtInput(e.target.value)}
              className="cyber-input mt-1.5 w-full rounded-lg p-3 font-mono text-xs"
            />
          </div>

          {jwtParsed.error ? (
            <div
              style={{
                borderColor: 'var(--status-danger)',
                backgroundColor: 'var(--status-danger-soft)',
                color: 'var(--status-danger)',
              }}
              className="rounded-lg border p-3 font-mono text-xs"
            >
              {jwtParsed.error}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="cyber-soft flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs">
                <KeyRound className="h-4 w-4 text-[var(--accent)]" />
                <span className="text-[var(--text-secondary)]">Срок жизни (exp):</span>
                <span
                  style={{
                    color:
                      jwtParsed.expValid === true
                        ? 'var(--status-ok)'
                        : jwtParsed.expValid === false
                          ? 'var(--status-danger)'
                          : 'var(--status-warn)',
                  }}
                  className="font-semibold"
                >
                  {jwtParsed.expStatus}
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <div className="mb-1 font-mono text-[11px] text-[var(--text-secondary)]">
                    HEADER
                  </div>
                  <pre className="cyber-soft overflow-x-auto rounded-lg p-3 font-mono text-xs text-[var(--accent)]">
                    {JSON.stringify(jwtParsed.header, null, 2)}
                  </pre>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[11px] text-[var(--text-secondary)]">
                    PAYLOAD
                  </div>
                  <pre className="cyber-soft overflow-x-auto rounded-lg p-3 font-mono text-xs text-[var(--status-ok)]">
                    {JSON.stringify(jwtParsed.payload, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
