import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  FileCheck2,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';

async function digestBufferHex(algo, buffer) {
  const digest = await window.crypto.subtle.digest(algo, buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function digestHex(algo, text) {
  const bytes = new TextEncoder().encode(text);
  return digestBufferHex(algo, bytes);
}

function bytesToBase64(bytes) {
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64.trim());
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function decodeBase64UrlBytes(segment) {
  const padded = segment
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(segment.length / 4) * 4, '=');
  return base64ToBytes(padded);
}

function decodeBase64UrlJson(segment) {
  return JSON.parse(new TextDecoder().decode(decodeBase64UrlBytes(segment)));
}

async function deriveAesKey(passphrase, salt) {
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptAesGcm(plainText, passphrase) {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plainText)
  );
  const cipherBytes = new Uint8Array(cipherBuffer);
  const packed = new Uint8Array(salt.length + iv.length + cipherBytes.length);
  packed.set(salt, 0);
  packed.set(iv, salt.length);
  packed.set(cipherBytes, salt.length + iv.length);
  return bytesToBase64(packed);
}

async function decryptAesGcm(packedBase64, passphrase) {
  const packed = base64ToBytes(packedBase64);
  if (packed.length < 29) {
    throw new Error('Некорректный формат шифротекста');
  }
  const salt = packed.slice(0, 16);
  const iv = packed.slice(16, 28);
  const cipherBytes = packed.slice(28);
  const key = await deriveAesKey(passphrase, salt);
  const plainBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    cipherBytes
  );
  return new TextDecoder().decode(plainBuffer);
}

function applyCaesar(text, shift) {
  const norm = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + norm) % 26) + base);
  });
}

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzdHVkZW50XzAxIiwicm9sZSI6IkNZQkVSX0xBQiIsImV4cCI6MTkwMDAwMDAwMH0.demo_signature';

const SAMPLE_NONE_JWT =
  'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJhZG1pbiIsInJvbGUiOiJTVVBFUlVTRVIifQ.';

export default function CryptoToolkit({ onCryptoUsed }) {
  const [subTab, setSubTab] = useState('hash');
  const [hashInput, setHashInput] = useState('CyberSec Hub // Cyber Security');
  const [sha256, setSha256] = useState('');
  const [sha512, setSha512] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // File Drag & Drop SHA-256
  const [fileInfo, setFileInfo] = useState(null);
  const [expectedHash, setExpectedHash] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // AES-GCM + PBKDF2
  const [aesMode, setAesMode] = useState('encrypt');
  const [aesPass, setAesPass] = useState('cyber-lab-key');
  const [aesInput, setAesInput] = useState('Секретное сообщение для передачи');
  const [aesOutput, setAesOutput] = useState('');
  const [aesError, setAesError] = useState('');

  // Base64
  const [b64Mode, setB64Mode] = useState('encode');
  const [b64Input, setB64Input] = useState('Привет, Cyber Lab!');

  // JWT
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);
  const [jwtSecret, setJwtSecret] = useState('cyberlab-secret');
  const [jwtSigStatus, setJwtSigStatus] = useState({ state: 'idle', label: '' });

  // CTF utilities
  const [ctfTool, setCtfTool] = useState('hex');
  const [ctfMode, setCtfMode] = useState('encode');
  const [ctfInput, setCtfInput] = useState('flag{cyber_lab_2026}');
  const [caesarShift, setCaesarShift] = useState(13);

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

  const handleFileCheck = async (file) => {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const hash = await digestBufferHex('SHA-256', buffer);
    setFileInfo({ name: file.name, size: file.size, sha256: hash });
    if (onCryptoUsed) onCryptoUsed();
  };

  const handleAesRun = async () => {
    setAesError('');
    if (!aesPass) {
      setAesError('Укажите ключевую фразу (пароль) для PBKDF2.');
      return;
    }
    try {
      if (aesMode === 'encrypt') {
        const res = await encryptAesGcm(aesInput, aesPass);
        setAesOutput(res);
      } else {
        const res = await decryptAesGcm(aesInput, aesPass);
        setAesOutput(res);
      }
      if (onCryptoUsed) onCryptoUsed();
    } catch {
      setAesOutput('');
      setAesError(
        aesMode === 'decrypt'
          ? 'Ошибка расшифровки: неверный пароль или повреждённый шифротекст.'
          : 'Ошибка шифрования.'
      );
    }
  };

  const b64Output = useMemo(() => {
    try {
      if (b64Mode === 'encode') {
        const bytes = new TextEncoder().encode(b64Input);
        return bytesToBase64(bytes);
      }
      const bytes = base64ToBytes(b64Input);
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
        expStatus = expValid ? `[ АКТИВЕН ] до ${expDate}` : `[ ИСТЁК ] ${expDate}`;
      }

      const vulns = [];
      if (String(header.alg || '').toLowerCase() === 'none') {
        vulns.push('КРИТИЧНО: alg: "none" — подпись отключена, токен можно подделать!');
      }
      if (typeof payload.exp !== 'number') {
        vulns.push('ПРЕДУПРЕЖДЕНИЕ: отсутствует поле exp (токен бессрочный).');
      } else if (expValid === false) {
        vulns.push('Срок действия токена (exp) истёк.');
      }

      return { header, payload, expStatus, expValid, vulns, parts };
    } catch {
      return { error: 'Не удалось декодировать JSON внутри JWT-токена.' };
    }
  }, [jwtInput]);

  useEffect(() => {
    let active = true;
    const verifyHs256 = async () => {
      if (jwtParsed.error) {
        setJwtSigStatus({ state: 'idle', label: '' });
        return;
      }
      const alg = String(jwtParsed.header?.alg || '').toUpperCase();
      if (alg === 'NONE') {
        setJwtSigStatus({ state: 'warn', label: '[ НЕТ ПОДПИСИ ] alg: none' });
        return;
      }
      if (alg !== 'HS256') {
        setJwtSigStatus({ state: 'warn', label: `[ ${alg || 'UNKNOWN'} ] Проверка поддерживается для HS256` });
        return;
      }
      if (!jwtSecret) {
        setJwtSigStatus({ state: 'idle', label: 'Введите секретный ключ для проверки подписи' });
        return;
      }
      try {
        const key = await window.crypto.subtle.importKey(
          'raw',
          new TextEncoder().encode(jwtSecret),
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['verify']
        );
        const data = new TextEncoder().encode(`${jwtParsed.parts[0]}.${jwtParsed.parts[1]}`);
        const sig = decodeBase64UrlBytes(jwtParsed.parts[2]);
        const valid = await window.crypto.subtle.verify('HMAC', key, sig, data);
        if (active) {
          setJwtSigStatus({
            state: valid ? 'ok' : 'fail',
            label: valid ? '[ ПОДПИСЬ ВЕРНА (HS256) ]' : '[ ПОДПИСЬ НЕВАЛИДНА ]',
          });
        }
      } catch {
        if (active) {
          setJwtSigStatus({ state: 'fail', label: '[ ОШИБКА ПРОВЕРКИ ПОДПИСИ ]' });
        }
      }
    };
    verifyHs256();
    return () => {
      active = false;
    };
  }, [jwtParsed, jwtSecret]);

  const ctfOutput = useMemo(() => {
    try {
      if (ctfTool === 'hex') {
        if (ctfMode === 'encode') {
          return Array.from(new TextEncoder().encode(ctfInput))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join(' ');
        }
        const cleaned = ctfInput.replace(/[^0-9a-fA-F]/g, '');
        if (cleaned.length % 2 !== 0) return 'Ошибка: нечётное количество hex-символов.';
        const bytes = new Uint8Array(cleaned.length / 2);
        for (let i = 0; i < cleaned.length; i += 2) {
          bytes[i / 2] = Number.parseInt(cleaned.slice(i, i + 2), 16);
        }
        return new TextDecoder().decode(bytes);
      }

      if (ctfTool === 'url') {
        return ctfMode === 'encode'
          ? encodeURIComponent(ctfInput)
          : decodeURIComponent(ctfInput);
      }

      const shift = ctfMode === 'encode' ? caesarShift : -caesarShift;
      return applyCaesar(ctfInput, shift);
    } catch {
      return 'Ошибка преобразования входных данных.';
    }
  }, [ctfTool, ctfMode, ctfInput, caesarShift]);

  const copyText = async (key, text) => {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    if (onCryptoUsed) onCryptoUsed();
    setTimeout(() => setCopiedKey(''), 1400);
  };

  const fileHashMatch =
    fileInfo && expectedHash.trim()
      ? fileInfo.sha256.toLowerCase() === expectedHash.trim().toLowerCase()
      : null;

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
            <Lock className="h-4 w-4 text-[var(--text-primary)]" />
            <span>Web Crypto API // Локальная крипто-песочница</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            Хеши, AES-GCM, JWT-инспектор и CTF-утилиты
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {[
            { id: 'hash', label: 'SHA-256 / Файл' },
            { id: 'aes', label: 'AES-GCM' },
            { id: 'base64', label: 'Base64' },
            { id: 'jwt', label: 'JWT-инспектор' },
            { id: 'ctf', label: 'CTF-утилиты' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                if (onCryptoUsed) onCryptoUsed();
              }}
              className={`rounded-md px-3 py-1.5 font-semibold cursor-pointer ${
                subTab === t.id ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'hash' && (
        <div className="space-y-5">
          <div className="space-y-3">
            <div>
              <label htmlFor="hash-input" className="block text-xs text-[var(--text-secondary)]">
                Исходный текст (мгновенный пересчёт)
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

            <div className="cyber-soft rounded-lg p-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>SHA-256 (256 бит)</span>
                <button
                  type="button"
                  onClick={() => copyText('256', sha256)}
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedKey === '256' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>Копия</span>
                </button>
              </div>
              <div className="mt-1.5 font-mono text-xs break-all text-[var(--text-primary)]">
                {sha256}
              </div>
            </div>

            <div className="cyber-soft rounded-lg p-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>SHA-512 (512 бит)</span>
                <button
                  type="button"
                  onClick={() => copyText('512', sha512)}
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedKey === '512' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>Копия</span>
                </button>
              </div>
              <div className="mt-1.5 font-mono text-xs break-all text-[var(--text-secondary)]">
                {sha512}
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--border-color)] pt-4 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
              <FileCheck2 className="h-4 w-4" />
              <span>Проверка контрольной суммы файла (SHA-256, Drag &amp; Drop)</span>
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) handleFileCheck(dropped);
              }}
              className={`cyber-soft flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-5 text-center text-xs cursor-pointer transition-colors ${
                isDragging ? 'border-[var(--text-primary)]' : 'border-[var(--border-color)]'
              }`}
            >
              <Upload className="h-5 w-5 text-[var(--text-primary)]" />
              <span className="font-medium text-[var(--text-primary)]">
                Перетащите файл сюда или нажмите для выбора
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Файл обрабатывается локально в браузере и никуда не загружается
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) handleFileCheck(picked);
                }}
              />
            </label>

            {fileInfo && (
              <div className="cyber-soft rounded-lg p-3.5 space-y-2.5 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {fileInfo.name} ({(fileInfo.size / 1024).toFixed(1)} КБ)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('file-sha', fileInfo.sha256)}
                    className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {copiedKey === 'file-sha' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>Копия SHA-256</span>
                  </button>
                </div>
                <div className="break-all text-[var(--text-primary)]">{fileInfo.sha256}</div>

                <div>
                  <input
                    type="text"
                    value={expectedHash}
                    onChange={(e) => setExpectedHash(e.target.value)}
                    placeholder="Вставьте ожидаемый SHA-256 для сверки..."
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  />
                  {fileHashMatch !== null && (
                    <div className="mt-2 flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                      {fileHashMatch ? (
                        <ShieldCheck className="h-4 w-4" />
                      ) : (
                        <ShieldAlert className="h-4 w-4" />
                      )}
                      <span>
                        {fileHashMatch
                          ? '[ СОВПАДАЕТ ] Контрольная сумма верна'
                          : '[ НЕ СОВПАДАЕТ ] Хеш файла отличается'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'aes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  setAesMode('encrypt');
                  setAesOutput('');
                  setAesError('');
                }}
                className={`rounded-md px-3 py-1.5 cursor-pointer ${
                  aesMode === 'encrypt' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                Зашифровать (AES-256-GCM)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAesMode('decrypt');
                  if (aesOutput) setAesInput(aesOutput);
                  setAesOutput('');
                  setAesError('');
                }}
                className={`rounded-md px-3 py-1.5 cursor-pointer ${
                  aesMode === 'decrypt' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                Расшифровать
              </button>
            </div>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              PBKDF2 (100k, SHA-256) + random salt &amp; IV
            </span>
          </div>

          <div>
            <label className="block text-xs text-[var(--text-secondary)]">
              Ключевая фраза (пароль)
            </label>
            <input
              type="text"
              value={aesPass}
              onChange={(e) => setAesPass(e.target.value)}
              className="cyber-input mt-1 w-full rounded-lg px-3.5 py-2 font-mono text-xs"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">
                {aesMode === 'encrypt' ? 'Открытый текст' : 'Base64 шифротекст'}
              </label>
              <textarea
                rows={4}
                value={aesInput}
                onChange={(e) => setAesInput(e.target.value)}
                className="cyber-input mt-1.5 w-full rounded-lg p-3 font-mono text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs text-[var(--text-secondary)]">Результат</label>
                {aesOutput && (
                  <button
                    type="button"
                    onClick={() => copyText('aes', aesOutput)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {copiedKey === 'aes' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>Копия</span>
                  </button>
                )}
              </div>
              <div className="cyber-soft mt-1.5 min-h-[106px] rounded-lg p-3 font-mono text-xs break-all text-[var(--text-primary)]">
                {aesError || aesOutput || 'Нажмите «Выполнить» для расчёта...'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAesRun}
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{aesMode === 'encrypt' ? 'Зашифровать' : 'Расшифровать'}</span>
          </button>
        </div>
      )}

      {subTab === 'base64' && (
        <div className="space-y-4">
          <div className="flex gap-2 font-mono text-xs">
            <button
              type="button"
              onClick={() => setB64Mode('encode')}
              className={`rounded-md px-3 py-1.5 cursor-pointer ${
                b64Mode === 'encode' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              Кодировать (UTF-8 → Base64)
            </button>
            <button
              type="button"
              onClick={() => setB64Mode('decode')}
              className={`rounded-md px-3 py-1.5 cursor-pointer ${
                b64Mode === 'decode' ? 'btn-primary' : 'btn-secondary'
              }`}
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
              <div className="cyber-soft mt-1.5 min-h-[106px] rounded-lg p-3 font-mono text-xs break-all text-[var(--text-primary)]">
                {b64Output}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'jwt' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="jwt-input" className="text-xs text-[var(--text-secondary)]">
              Вставьте JWT-токен (декодируется и проверяется локально)
            </label>
            <div className="flex gap-1.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setJwtInput(SAMPLE_JWT)}
                className="btn-secondary rounded px-2.5 py-1 cursor-pointer"
              >
                Демо HS256
              </button>
              <button
                type="button"
                onClick={() => setJwtInput(SAMPLE_NONE_JWT)}
                className="btn-secondary rounded px-2.5 py-1 cursor-pointer"
              >
                Уязвимый alg:none
              </button>
            </div>
          </div>

          <textarea
            id="jwt-input"
            rows={3}
            value={jwtInput}
            onChange={(e) => setJwtInput(e.target.value)}
            className="cyber-input w-full rounded-lg p-3 font-mono text-xs"
          />

          <div>
            <label className="block text-xs text-[var(--text-secondary)]">
              Секретный ключ для проверки подписи HS256
            </label>
            <input
              type="text"
              value={jwtSecret}
              onChange={(e) => setJwtSecret(e.target.value)}
              placeholder="Введите secret key..."
              className="cyber-input mt-1 w-full rounded-lg px-3.5 py-2 font-mono text-xs"
            />
          </div>

          {jwtParsed.error ? (
            <div className="cyber-soft rounded-lg p-3 font-mono text-xs text-[var(--text-primary)]">
              {jwtParsed.error}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="cyber-soft flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs">
                  <KeyRound className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  <span className="text-[var(--text-secondary)]">exp:</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {jwtParsed.expStatus}
                  </span>
                </div>

                <div className="cyber-soft flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs">
                  {jwtSigStatus.state === 'ok' ? (
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  )}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {jwtSigStatus.label}
                  </span>
                </div>
              </div>

              {jwtParsed.vulns.length > 0 && (
                <div className="space-y-1.5">
                  {jwtParsed.vulns.map((v, idx) => (
                    <div
                      key={idx}
                      className="cyber-soft flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{v}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <div className="mb-1 font-mono text-[11px] text-[var(--text-muted)]">HEADER</div>
                  <pre className="cyber-soft overflow-x-auto rounded-lg p-3 font-mono text-xs text-[var(--text-primary)]">
                    {JSON.stringify(jwtParsed.header, null, 2)}
                  </pre>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[11px] text-[var(--text-muted)]">PAYLOAD</div>
                  <pre className="cyber-soft overflow-x-auto rounded-lg p-3 font-mono text-xs text-[var(--text-secondary)]">
                    {JSON.stringify(jwtParsed.payload, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'ctf' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'hex', label: 'Hex' },
                { id: 'url', label: 'URL-encode' },
                { id: 'caesar', label: 'ROT13 / Caesar' },
              ].map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setCtfTool(tool.id)}
                  className={`rounded-md px-3 py-1.5 cursor-pointer ${
                    ctfTool === tool.id ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {tool.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCtfMode('encode')}
                className={`rounded-md px-2.5 py-1 cursor-pointer ${
                  ctfMode === 'encode' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                Кодировать
              </button>
              <button
                type="button"
                onClick={() => setCtfMode('decode')}
                className={`rounded-md px-2.5 py-1 cursor-pointer ${
                  ctfMode === 'decode' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                Декодировать
              </button>
            </div>
          </div>

          {ctfTool === 'caesar' && (
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="text-[var(--text-secondary)]">Сдвиг (ROT):</span>
              <input
                type="number"
                min={1}
                max={25}
                value={caesarShift}
                onChange={(e) => setCaesarShift(Number(e.target.value) || 13)}
                className="cyber-input w-20 rounded-lg px-2.5 py-1 text-xs"
              />
              <button
                type="button"
                onClick={() => setCaesarShift(13)}
                className="btn-secondary rounded px-2.5 py-1 cursor-pointer"
              >
                ROT13
              </button>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Входные данные</label>
              <textarea
                rows={4}
                value={ctfInput}
                onChange={(e) => setCtfInput(e.target.value)}
                className="cyber-input mt-1.5 w-full rounded-lg p-3 font-mono text-xs"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs text-[var(--text-secondary)]">Результат</label>
                <button
                  type="button"
                  onClick={() => copyText('ctf', ctfOutput)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedKey === 'ctf' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>Копия</span>
                </button>
              </div>
              <div className="cyber-soft mt-1.5 min-h-[106px] rounded-lg p-3 font-mono text-xs break-all text-[var(--text-primary)]">
                {ctfOutput}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
