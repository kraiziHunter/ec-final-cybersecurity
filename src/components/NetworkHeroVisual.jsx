import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

const NODES = [
  { id: 'client', label: 'Студент / Браузер', role: 'TLS 1.3 запрос', x: 0.16, y: 0.3, kind: 'edge' },
  { id: 'campus', label: 'Кампус Wi-Fi', role: '802.1X + WPA3', x: 0.16, y: 0.72, kind: 'edge' },
  { id: 'shield', label: 'Межсетевой экран', role: 'Фильтрация и WAF', x: 0.5, y: 0.5, kind: 'core' },
  { id: 'lab', label: 'Киберполигон', role: 'Изолированный стенд', x: 0.84, y: 0.28, kind: 'safe' },
  { id: 'siem', label: 'Центр мониторинга', role: 'Анализ событий SOC', x: 0.84, y: 0.72, kind: 'safe' },
];

const LINKS = [
  ['client', 'shield', 'encrypted'],
  ['campus', 'shield', 'encrypted'],
  ['shield', 'lab', 'verified'],
  ['shield', 'siem', 'verified'],
];

export default function NetworkHeroVisual() {
  const canvasRef = useRef(null);
  const [hoveredNode, setHoveredNode] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const packets = Array.from({ length: 12 }, (_, idx) => ({
      linkIndex: idx % LINKS.length,
      progress: (idx * 0.25) % 1,
      speed: 0.0045 + (idx % 3) * 0.0012,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    const draw = () => {
      tick += 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      // Мягкая техническая сетка
      ctx.strokeStyle = 'rgba(226, 230, 236, 0.7)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const pos = {};
      NODES.forEach((n) => {
        pos[n.id] = { ...n, px: n.x * width, py: n.y * height };
      });

      // Линии связи
      LINKS.forEach(([from, to, type]) => {
        const a = pos[from];
        const b = pos[to];
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.strokeStyle = type === 'encrypted' ? 'rgba(30, 58, 95, 0.35)' : 'rgba(15, 118, 110, 0.45)';
        ctx.lineWidth = 1.75;
        ctx.stroke();
      });

      // Анимированные зашифрованные пакеты
      packets.forEach((p) => {
        const [from, to, type] = LINKS[p.linkIndex];
        const a = pos[from];
        const b = pos[to];
        p.progress = (p.progress + p.speed) % 1;
        const x = a.px + (b.px - a.px) * p.progress;
        const y = a.py + (b.py - a.py) * p.progress;

        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = type === 'encrypted' ? '#1E3A5F' : '#0F766E';
        ctx.fill();
      });

      // Узлы сети
      NODES.forEach((n) => {
        const { px, py } = pos[n.id];
        const isCore = n.kind === 'core';
        const color = n.kind === 'edge' ? '#1E3A5F' : '#0F766E';

        if (isCore) {
          const ring = ((tick % 90) / 90) * 20;
          ctx.beginPath();
          ctx.arc(px, py, 14 + ring, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(15, 118, 110, ${0.4 * (1 - (tick % 90) / 90)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, isCore ? 12 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, isCore ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '600 11px "Inter", sans-serif';
        ctx.fillStyle = '#111827';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, px, py - (isCore ? 18 : 14));
      });

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const hit = NODES.find((n) => Math.hypot(mx - n.x * rect.width, my - n.y * rect.height) < 24);
    setHoveredNode(hit || null);
  };

  return (
    <div className="card-elevated relative h-[320px] w-full overflow-hidden rounded-xl sm:h-[360px]">
      <div className="flex items-center justify-between border-b border-[#E2E6EC] bg-[#EDF1F5]/70 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 font-medium text-[#1E3A5F]">
          <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
          <span>Схема защищённого периметра кампуса</span>
        </div>
        <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0F766E]">
          TLS 1.3 · АКТИВНО
        </span>
      </div>

      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredNode(null)}
        className="h-[calc(100%-41px)] w-full cursor-pointer"
      />

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-[#E2E6EC] bg-[#FFFFFF]/95 px-3 py-2 text-xs shadow-xs">
        {hoveredNode ? (
          <div>
            <div className="font-semibold text-[#111827]">{hoveredNode.label}</div>
            <div className="font-mono text-[11px] text-[#0F766E]">{hoveredNode.role}</div>
          </div>
        ) : (
          <div className="text-[#4B5563]">Наведите на узел схемы для просмотра деталей</div>
        )}
      </div>
    </div>
  );
}
