import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Network,
  Play,
  Plus,
  RotateCcw,
  Shield,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

function ipToInt(ip) {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let result = 0;
  for (let i = 0; i < 4; i += 1) {
    if (!/^\d+$/.test(parts[i])) return null;
    const num = Number.parseInt(parts[i], 10);
    if (num < 0 || num > 255) return null;
    result = ((result << 8) | num) >>> 0;
  }
  return result;
}

function intToIp(num) {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

function intToBinary(num) {
  return [
    ((num >>> 24) & 255).toString(2).padStart(8, '0'),
    ((num >>> 16) & 255).toString(2).padStart(8, '0'),
    ((num >>> 8) & 255).toString(2).padStart(8, '0'),
    (num & 255).toString(2).padStart(8, '0'),
  ].join('.');
}

function getIpScope(ipInt) {
  const a = (ipInt >>> 24) & 255;
  const b = (ipInt >>> 16) & 255;
  if (a === 10) return 'RFC 1918 (Частная сеть 10.0.0.0/8)';
  if (a === 172 && b >= 16 && b <= 31) return 'RFC 1918 (Частная сеть 172.16.0.0/12)';
  if (a === 192 && b === 168) return 'RFC 1918 (Частная сеть 192.168.0.0/16)';
  if (a === 127) return 'Loopback (127.0.0.0/8)';
  if (a === 100 && b >= 64 && b <= 127) return 'CGNAT (100.64.0.0/10)';
  return 'Публичный IPv4';
}

function calculateSubnet(cidrInput) {
  const parts = cidrInput.trim().split('/');
  if (parts.length !== 2) {
    return { error: 'Укажите адрес в формате IP/CIDR, например 192.168.10.45/24' };
  }
  const ipInt = ipToInt(parts[0]);
  if (ipInt === null) {
    return { error: 'Некорректный IPv4-адрес.' };
  }
  if (!/^\d+$/.test(parts[1])) {
    return { error: 'Некорректная маска CIDR (ожидается число от 0 до 32).' };
  }
  const prefix = Number.parseInt(parts[1], 10);
  if (prefix < 0 || prefix > 32) {
    return { error: 'Префикс CIDR должен быть от 0 до 32.' };
  }

  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefix);

  let usableHosts = Math.max(0, totalAddresses - 2);
  let firstHost = intToIp((networkInt + 1) >>> 0);
  let lastHost = intToIp((broadcastInt - 1) >>> 0);

  if (prefix === 32) {
    usableHosts = 1;
    firstHost = intToIp(networkInt);
    lastHost = intToIp(networkInt);
  } else if (prefix === 31) {
    usableHosts = 2;
    firstHost = intToIp(networkInt);
    lastHost = intToIp(broadcastInt);
  }

  return {
    ip: intToIp(ipInt),
    prefix,
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    mask: intToIp(maskInt),
    wildcard: intToIp(wildcardInt),
    firstHost,
    lastHost,
    totalAddresses,
    usableHosts,
    scope: getIpScope(ipInt),
    ipBinary: intToBinary(ipInt),
    maskBinary: intToBinary(maskInt),
  };
}

function matchCidr(ipStr, ruleCidr) {
  const target = ruleCidr.trim().toLowerCase();
  if (target === 'any' || target === '0.0.0.0/0' || target === '*') return true;
  const ipInt = ipToInt(ipStr);
  if (ipInt === null) return false;

  if (!target.includes('/')) {
    const exactInt = ipToInt(target);
    return exactInt !== null && ipInt === exactInt;
  }

  const [netStr, prefixStr] = target.split('/');
  const netInt = ipToInt(netStr);
  const prefix = Number.parseInt(prefixStr, 10);
  if (netInt === null || Number.isNaN(prefix) || prefix < 0 || prefix > 32) return false;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  return ((ipInt & maskInt) >>> 0) === ((netInt & maskInt) >>> 0);
}

function evaluatePacket(rules, packet) {
  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i];
    const protoOk = rule.proto === 'ANY' || rule.proto === packet.proto;
    const srcOk = matchCidr(packet.srcIp, rule.src);
    const dstOk = matchCidr(packet.dstIp, rule.dst);
    const portOk =
      rule.port.trim().toLowerCase() === 'any' ||
      String(rule.port).trim() === String(packet.dstPort).trim();

    if (protoOk && srcOk && dstOk && portOk) {
      return { action: rule.action, matchedIndex: i, rule };
    }
  }
  return { action: 'DENY', matchedIndex: -1, rule: null };
}

const DEFAULT_RULES = [
  { id: 1, action: 'ALLOW', proto: 'TCP', src: 'any', dst: '10.0.1.0/24', port: '443' },
  { id: 2, action: 'ALLOW', proto: 'TCP', src: '192.168.1.0/24', dst: '10.0.1.10', port: '22' },
  { id: 3, action: 'DENY', proto: 'TCP', src: 'any', dst: '10.0.1.0/24', port: '22' },
  { id: 4, action: 'DENY', proto: 'ANY', src: 'any', dst: 'any', port: 'any' },
];

const FIREWALL_MISSIONS = [
  {
    id: 'ssh-hardening',
    title: 'Миссия 1: Закрыть SSH снаружи',
    desc: 'Разрешите HTTPS (443) всем, SSH (22) к 10.0.1.10 только из 192.168.1.0/24, и заблокируйте SSH из интернета.',
    tests: [
      { label: 'Админ SSH', packet: { srcIp: '192.168.1.25', dstIp: '10.0.1.10', proto: 'TCP', dstPort: '22' }, expect: 'ALLOW' },
      { label: 'Внешний SSH', packet: { srcIp: '45.12.33.8', dstIp: '10.0.1.10', proto: 'TCP', dstPort: '22' }, expect: 'DENY' },
      { label: 'Публичный HTTPS', packet: { srcIp: '8.8.4.4', dstIp: '10.0.1.20', proto: 'TCP', dstPort: '443' }, expect: 'ALLOW' },
    ],
  },
  {
    id: 'db-isolation',
    title: 'Миссия 2: Изоляция базы данных',
    desc: 'Разрешите доступ к PostgreSQL (TCP:5432 на 10.0.1.50) только с веб-сервера 10.0.1.5, остальным запретите.',
    tests: [
      { label: 'Web → DB', packet: { srcIp: '10.0.1.5', dstIp: '10.0.1.50', proto: 'TCP', dstPort: '5432' }, expect: 'ALLOW' },
      { label: 'Внешний → DB', packet: { srcIp: '91.108.4.1', dstIp: '10.0.1.50', proto: 'TCP', dstPort: '5432' }, expect: 'DENY' },
      { label: 'Офис → DB', packet: { srcIp: '192.168.1.15', dstIp: '10.0.1.50', proto: 'TCP', dstPort: '5432' }, expect: 'DENY' },
    ],
  },
];

const CIDR_PRESETS = [
  '192.168.10.45/24',
  '10.0.1.77/26',
  '172.16.40.10/16',
  '192.168.99.2/30',
];

export default function NetworkLab() {
  const [subTab, setSubTab] = useState('cidr');
  const [cidrInput, setCidrInput] = useState('192.168.10.45/24');

  const [rules, setRules] = useState(DEFAULT_RULES);
  const [newRule, setNewRule] = useState({
    action: 'ALLOW',
    proto: 'TCP',
    src: '10.0.1.5',
    dst: '10.0.1.50',
    port: '5432',
  });
  const [packet, setPacket] = useState({
    srcIp: '45.12.33.8',
    dstIp: '10.0.1.10',
    proto: 'TCP',
    dstPort: '22',
  });
  const [missionReport, setMissionReport] = useState(null);

  const subnet = useMemo(() => calculateSubnet(cidrInput), [cidrInput]);
  const packetEval = useMemo(() => evaluatePacket(rules, packet), [rules, packet]);

  const handleAddRule = (e) => {
    e.preventDefault();
    setRules((prev) => [
      {
        id: Date.now(),
        action: newRule.action,
        proto: newRule.proto,
        src: newRule.src.trim() || 'any',
        dst: newRule.dst.trim() || 'any',
        port: newRule.port.trim() || 'any',
      },
      ...prev,
    ]);
    setMissionReport(null);
  };

  const moveRule = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= rules.length) return;
    setRules((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setMissionReport(null);
  };

  const deleteRule = (id) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    setMissionReport(null);
  };

  const runMission = (mission) => {
    const results = mission.tests.map((t) => {
      const actual = evaluatePacket(rules, t.packet).action;
      return { ...t, actual, ok: actual === t.expect };
    });
    setMissionReport({
      title: mission.title,
      passed: results.every((r) => r.ok),
      results,
    });
  };

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
            <Network className="h-4 w-4 text-[var(--text-primary)]" />
            <span>Network Security Engineer // Сеть и Firewall</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            CIDR-калькулятор подсетей и тренажёр правил Firewall
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setSubTab('cidr')}
            className={`rounded-md px-3 py-1.5 font-semibold cursor-pointer ${
              subTab === 'cidr' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            CIDR / Подсети
          </button>
          <button
            type="button"
            onClick={() => setSubTab('firewall')}
            className={`rounded-md px-3 py-1.5 font-semibold cursor-pointer ${
              subTab === 'firewall' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            Тренажёр Firewall
          </button>
        </div>
      </div>

      {subTab === 'cidr' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0 sm:min-w-[240px] flex-1">
              <label htmlFor="cidr-input" className="block text-xs text-[var(--text-secondary)]">
                Введите IPv4 адрес и префикс CIDR
              </label>
              <input
                id="cidr-input"
                type="text"
                value={cidrInput}
                onChange={(e) => setCidrInput(e.target.value)}
                placeholder="192.168.10.45/24"
                className="cyber-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 font-mono text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {CIDR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCidrInput(preset)}
                  className="btn-secondary rounded-md px-2.5 py-2 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {subnet.error ? (
            <div className="cyber-soft rounded-lg p-3 font-mono text-xs text-[var(--text-primary)]">
              {subnet.error}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="cyber-soft flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 font-mono text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  Диапазон: {subnet.scope}
                </span>
                <span className="text-[var(--text-secondary)]">
                  Рабочих хостов: <strong className="text-[var(--text-primary)]">{subnet.usableHosts.toLocaleString('ru-RU')}</strong> (всего {subnet.totalAddresses.toLocaleString('ru-RU')})
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 font-mono text-xs">
                <div className="cyber-soft rounded-lg p-3">
                  <div className="text-[10px] text-[var(--text-muted)]">АДРЕС СЕТИ (NETWORK)</div>
                  <div className="mt-1 font-semibold text-[var(--text-primary)]">
                    {subnet.network}/{subnet.prefix}
                  </div>
                </div>
                <div className="cyber-soft rounded-lg p-3">
                  <div className="text-[10px] text-[var(--text-muted)]">BROADCAST АДРЕС</div>
                  <div className="mt-1 font-semibold text-[var(--text-primary)]">
                    {subnet.broadcast}
                  </div>
                </div>
                <div className="cyber-soft rounded-lg p-3">
                  <div className="text-[10px] text-[var(--text-muted)]">МАСКА ПОДСЕТИ</div>
                  <div className="mt-1 font-semibold text-[var(--text-primary)]">{subnet.mask}</div>
                </div>
                <div className="cyber-soft rounded-lg p-3">
                  <div className="text-[10px] text-[var(--text-muted)]">ПЕРВЫЙ ХОСТ</div>
                  <div className="mt-1 text-[var(--text-primary)]">{subnet.firstHost}</div>
                </div>
                <div className="cyber-soft rounded-lg p-3">
                  <div className="text-[10px] text-[var(--text-muted)]">ПОСЛЕДНИЙ ХОСТ</div>
                  <div className="mt-1 text-[var(--text-primary)]">{subnet.lastHost}</div>
                </div>
                <div className="cyber-soft rounded-lg p-3">
                  <div className="text-[10px] text-[var(--text-muted)]">WILDCARD МАСКА</div>
                  <div className="mt-1 text-[var(--text-secondary)]">{subnet.wildcard}</div>
                </div>
              </div>

              <div className="cyber-soft rounded-lg p-3.5 space-y-1.5 font-mono text-xs">
                <div className="text-[10px] uppercase text-[var(--text-muted)]">
                  Двоичное представление (Binary)
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">IP:</span>
                  <span className="text-[var(--text-primary)]">{subnet.ipBinary}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">Маска:</span>
                  <span className="text-[var(--text-primary)]">{subnet.maskBinary}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'firewall' && (
        <div className="space-y-5">
          <div className="grid gap-3 md:grid-cols-2">
            {FIREWALL_MISSIONS.map((m) => (
              <div key={m.id} className="cyber-soft rounded-lg p-3.5 space-y-2">
                <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                  {m.title}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{m.desc}</p>
                <button
                  type="button"
                  onClick={() => runMission(m)}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-[11px] font-semibold cursor-pointer"
                >
                  <Play className="h-3 w-3" />
                  <span>Проверить правила</span>
                </button>
              </div>
            ))}
          </div>

          {missionReport && (
            <div className="cyber-soft rounded-lg p-3.5 space-y-2 font-mono text-xs">
              <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                {missionReport.passed ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4" />
                )}
                <span>
                  {missionReport.title}:{' '}
                  {missionReport.passed ? '[ ПРОЙДЕНА ]' : '[ ЕСТЬ ОШИБКИ ]'}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {missionReport.results.map((r, i) => (
                  <div key={i} className="rounded border border-[var(--border-color)] p-2">
                    <div className="font-semibold text-[var(--text-primary)]">
                      {r.label} ({r.ok ? 'OK' : 'FAIL'})
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      Ожидалось: {r.expect} · Получено: {r.actual}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="cyber-soft rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
                <Shield className="h-4 w-4" />
                <span>Симулятор пакета (First-Match сверху вниз)</span>
              </div>
              <span
                style={
                  packetEval.action === 'ALLOW'
                    ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                    : undefined
                }
                className="rounded border border-[var(--border-color)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--text-primary)]"
              >
                РЕЗУЛЬТАТ: {packetEval.action}
                {packetEval.matchedIndex >= 0 ? ` (Правило #${packetEval.matchedIndex + 1})` : ' (Implicit Deny)'}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-4 font-mono text-xs">
              <input
                type="text"
                value={packet.srcIp}
                onChange={(e) => setPacket((p) => ({ ...p, srcIp: e.target.value }))}
                placeholder="Src IP"
                aria-label="Source IP"
                className="cyber-input rounded-lg px-3 py-2"
              />
              <input
                type="text"
                value={packet.dstIp}
                onChange={(e) => setPacket((p) => ({ ...p, dstIp: e.target.value }))}
                placeholder="Dst IP"
                aria-label="Destination IP"
                className="cyber-input rounded-lg px-3 py-2"
              />
              <select
                value={packet.proto}
                onChange={(e) => setPacket((p) => ({ ...p, proto: e.target.value }))}
                aria-label="Protocol"
                className="cyber-input rounded-lg px-3 py-2"
              >
                <option value="TCP">TCP</option>
                <option value="UDP">UDP</option>
              </select>
              <input
                type="text"
                value={packet.dstPort}
                onChange={(e) => setPacket((p) => ({ ...p, dstPort: e.target.value }))}
                placeholder="Dst Port"
                aria-label="Destination Port"
                className="cyber-input rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <form onSubmit={handleAddRule} className="cyber-soft rounded-lg p-3.5 space-y-2.5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Добавить правило в начало списка (приоритет #1)
              </span>
              <button
                type="button"
                onClick={() => {
                  setRules(DEFAULT_RULES);
                  setMissionReport(null);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Сбросить</span>
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-6 font-mono text-xs">
              <select
                value={newRule.action}
                onChange={(e) => setNewRule((r) => ({ ...r, action: e.target.value }))}
                className="cyber-input rounded-lg px-2.5 py-2"
              >
                <option value="ALLOW">ALLOW</option>
                <option value="DENY">DENY</option>
              </select>
              <select
                value={newRule.proto}
                onChange={(e) => setNewRule((r) => ({ ...r, proto: e.target.value }))}
                className="cyber-input rounded-lg px-2.5 py-2"
              >
                <option value="TCP">TCP</option>
                <option value="UDP">UDP</option>
                <option value="ANY">ANY</option>
              </select>
              <input
                type="text"
                value={newRule.src}
                onChange={(e) => setNewRule((r) => ({ ...r, src: e.target.value }))}
                placeholder="Src (CIDR / any)"
                className="cyber-input rounded-lg px-2.5 py-2"
              />
              <input
                type="text"
                value={newRule.dst}
                onChange={(e) => setNewRule((r) => ({ ...r, dst: e.target.value }))}
                placeholder="Dst (CIDR / any)"
                className="cyber-input rounded-lg px-2.5 py-2"
              />
              <input
                type="text"
                value={newRule.port}
                onChange={(e) => setNewRule((r) => ({ ...r, port: e.target.value }))}
                placeholder="Port / any"
                className="cyber-input rounded-lg px-2.5 py-2"
              />
              <button
                type="submit"
                className="btn-primary inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Добавить</span>
              </button>
            </div>
          </form>

          <div className="space-y-2">
            {rules.map((rule, idx) => {
              const isMatched = packetEval.matchedIndex === idx;
              return (
                <div
                  key={rule.id}
                  className={`cyber-soft flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 font-mono text-xs ${
                    isMatched ? 'border border-[var(--text-primary)]' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[var(--text-muted)]">#{idx + 1}</span>
                    <span
                      style={
                        rule.action === 'ALLOW'
                          ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                          : undefined
                      }
                      className="rounded border border-[var(--border-color)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-primary)]"
                    >
                      {rule.action}
                    </span>
                    <span className="text-[var(--text-primary)]">{rule.proto}</span>
                    <span className="text-[var(--text-secondary)]">
                      {rule.src} → {rule.dst}:{rule.port}
                    </span>
                    {isMatched && (
                      <span className="text-[10px] font-bold text-[var(--text-primary)]">
                        [ СРАБОТАЛО ]
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveRule(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Поднять правило"
                      className="btn-secondary rounded p-1 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveRule(idx, 1)}
                      disabled={idx === rules.length - 1}
                      aria-label="Опустить правило"
                      className="btn-secondary rounded p-1 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRule(rule.id)}
                      aria-label="Удалить правило"
                      className="btn-secondary rounded p-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
