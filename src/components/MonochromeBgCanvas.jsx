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

    const mouse = { x: -9999, y: -9999, active: false };
    const ripples = [];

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
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
      mouse.active = false;
    };

    const handleMouseDown = (e) => {
      if (prefersReduced) return;
      ripples.push({ x: e.clientX, y: e.clientY, radius: 4, alpha: 0.45 });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown);

    const nodeCount = width < 640 ? 40 : 78;
    const nodes = Array.from({ length: nodeCount }, () => {
      const baseVx = (Math.random() - 0.5) * 1.35;
      const baseVy = (Math.random() - 0.5) * 1.35;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.abs(baseVx) < 0.25 ? (baseVx < 0 ? -0.35 : 0.35) : baseVx,
        vy: Math.abs(baseVy) < 0.25 ? (baseVy < 0 ? -0.35 : 0.35) : baseVy,
        radius: 1.5 + Math.random() * 1.7,
      };
    });

    let tick = 0;

    const draw = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const rgb = isDark ? '250, 250, 250' : '9, 9, 11';
      const maxDist = width < 640 ? 130 : 175;
      const cursorRadius = 195;

      // Обновление узлов и активное взаимодействие с курсором
      if (!prefersReduced) {
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0) {
            n.x = 0;
            n.vx *= -1;
          } else if (n.x > width) {
            n.x = width;
            n.vx *= -1;
          }

          if (n.y < 0) {
            n.y = 0;
            n.vy *= -1;
          } else if (n.y > height) {
            n.y = height;
            n.vy *= -1;
          }

          if (mouse.active) {
            const dx = n.x - mouse.x;
            const dy = n.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < cursorRadius) {
              // Упругое отталкивание от курсора для живой реакции
              const force = (1 - dist / cursorRadius) * 2.1;
              n.x += (dx / dist) * force;
              n.y += (dy / dist) * force;
            }
          }
        }
      }

      // Связи между узлами + бегущие пакеты данных
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist > maxDist) continue;

          const alpha = (1 - dist / maxDist) * (isDark ? 0.2 : 0.16);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          if (!prefersReduced && (i + j) % 4 === 0) {
            const t = (tick * 0.015 + i * 0.13) % 1;
            const px = a.x + (b.x - a.x) * t;
            const py = a.y + (b.y - a.y) * t;
            ctx.beginPath();
            ctx.arc(px, py, 1.6, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${Math.min(alpha * 2.8, 0.65).toFixed(3)})`;
            ctx.fill();
          }
        }
      }

      // Паутина связей прямо от курсора к ближайшим узлам
      if (mouse.active) {
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          const dist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          if (dist < cursorRadius) {
            const cAlpha = (1 - dist / cursorRadius) * (isDark ? 0.42 : 0.34);
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(n.x, n.y);
            ctx.strokeStyle = `rgba(${rgb}, ${cAlpha.toFixed(3)})`;
            ctx.lineWidth = 1.15;
            ctx.stroke();
          }
        }

        // Тонкий прицел вокруг курсора
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 16, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb}, ${isDark ? 0.22 : 0.18})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Импульсные волны при клике
      for (let r = ripples.length - 1; r >= 0; r -= 1) {
        const rip = ripples[r];
        rip.radius += 4.5;
        rip.alpha *= 0.94;
        if (rip.alpha < 0.02) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb}, ${rip.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Узлы
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const nearMouse = mouse.active && Math.hypot(mouse.x - n.x, mouse.y - n.y) < cursorRadius;
        const nodeAlpha = nearMouse ? (isDark ? 0.65 : 0.55) : (isDark ? 0.28 : 0.22);
        ctx.beginPath();
        ctx.arc(n.x, n.y, nearMouse ? n.radius + 1.2 : n.radius, 0, Math.PI * 2);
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
      window.removeEventListener('mousedown', handleMouseDown);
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
