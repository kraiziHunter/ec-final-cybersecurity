import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function MonochromeBgCanvas() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animId = 0;

    const mouse = { x: -9999, y: -9999 };

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const nodeCount = width < 640 ? 24 : 44;
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: 1.4 + Math.random() * 1.4,
    }));

    let tick = 0;

    const draw = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const rgb = isDark ? '250, 250, 250' : '9, 9, 11';
      const maxDist = width < 640 ? 120 : 165;

      // Обновление позиций узлов
      if (!prefersReduced) {
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Деликатное притяжение к курсору
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 12 && dist < 180) {
            n.x += (dx / dist) * 0.22;
            n.y += (dy / dist) * 0.22;
          }
        }
      }

      // Линии связи и микро-импульсы
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist > maxDist) continue;

          const alpha = (1 - dist / maxDist) * (isDark ? 0.14 : 0.11);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Движущийся пакет данных на части связей
          if (!prefersReduced && (i + j) % 7 === 0) {
            const t = ((tick * 0.008 + i * 0.17) % 1);
            const px = a.x + (b.x - a.x) * t;
            const py = a.y + (b.y - a.y) * t;
            ctx.beginPath();
            ctx.arc(px, py, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${(alpha * 2.4).toFixed(3)})`;
            ctx.fill();
          }
        }
      }

      // Узлы
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const nearMouse = Math.hypot(mouse.x - n.x, mouse.y - n.y) < 140;
        const nodeAlpha = nearMouse ? (isDark ? 0.45 : 0.38) : (isDark ? 0.2 : 0.16);
        ctx.beginPath();
        ctx.arc(n.x, n.y, nearMouse ? n.radius + 0.9 : n.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${nodeAlpha})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
