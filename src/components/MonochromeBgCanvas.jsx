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
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animId = 0;
    let isHidden = document.hidden;

    const mouse = { x: -9999, y: -9999, active: false };
    const ripples = [];

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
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
      if (prefersReduced || ripples.length > 5) return;
      ripples.push({ x: e.clientX, y: e.clientY, radius: 4, alpha: 0.4 });
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });

    const nodeCount = width < 640 ? 16 : 30;
    const nodes = Array.from({ length: nodeCount }, () => {
      const baseVx = (Math.random() - 0.5) * 1.2;
      const baseVy = (Math.random() - 0.5) * 1.2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.abs(baseVx) < 0.25 ? (baseVx < 0 ? -0.35 : 0.35) : baseVx,
        vy: Math.abs(baseVy) < 0.25 ? (baseVy < 0 ? -0.35 : 0.35) : baseVy,
        radius: 1.5 + Math.random() * 1.4,
      };
    });

    let tick = 0;
    let lastFrameTime = 0;
    const FRAME_INTERVAL = 28; // ~35 FPS для лёгкой и плавной работы на любых ПК

    const draw = (now = 0) => {
      if (isHidden) return;
      if (lastFrameTime && now - lastFrameTime < FRAME_INTERVAL) {
        if (!prefersReduced) animId = requestAnimationFrame(draw);
        return;
      }
      lastFrameTime = now;
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';
      const rgb = isDark ? '250, 250, 250' : '9, 9, 11';
      const maxDist = width < 640 ? 130 : 175;
      const maxDistSq = maxDist * maxDist;
      const cursorRadius = 185;
      const cursorRadiusSq = cursorRadius * cursorRadius;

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
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < cursorRadiusSq) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / cursorRadius) * 2.0;
              n.x += (dx / dist) * force;
              n.y += (dy / dist) * force;
            }
          }
        }
      }

      // Батчинг рёбер в 3 корзины прозрачности (вместо сотен отдельных stroke())
      const lowEdges = [];
      const midEdges = [];
      const highEdges = [];
      const packets = [];

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > maxDistSq) continue;

          const ratio = 1 - Math.sqrt(distSq) / maxDist;
          if (ratio > 0.66) {
            highEdges.push(a.x, a.y, b.x, b.y);
          } else if (ratio > 0.33) {
            midEdges.push(a.x, a.y, b.x, b.y);
          } else {
            lowEdges.push(a.x, a.y, b.x, b.y);
          }

          if (!prefersReduced && (i + j) % 4 === 0) {
            const t = (tick * 0.015 + i * 0.13) % 1;
            packets.push(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
          }
        }
      }

      const drawEdgeBucket = (bucket, alpha) => {
        if (bucket.length === 0) return;
        ctx.beginPath();
        for (let k = 0; k < bucket.length; k += 4) {
          ctx.moveTo(bucket[k], bucket[k + 1]);
          ctx.lineTo(bucket[k + 2], bucket[k + 3]);
        }
        ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      };

      drawEdgeBucket(lowEdges, isDark ? 0.06 : 0.05);
      drawEdgeBucket(midEdges, isDark ? 0.13 : 0.1);
      drawEdgeBucket(highEdges, isDark ? 0.2 : 0.16);

      if (packets.length > 0) {
        ctx.beginPath();
        for (let k = 0; k < packets.length; k += 2) {
          const px = packets[k];
          const py = packets[k + 1];
          ctx.moveTo(px + 1.5, py);
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(${rgb}, ${isDark ? 0.45 : 0.38})`;
        ctx.fill();
      }

      // Связи от курсора к ближайшим узлам (одним stroke())
      if (mouse.active) {
        ctx.beginPath();
        let hasCursorLines = false;
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          const dx = n.x - mouse.x;
          const dy = n.y - mouse.y;
          if (dx * dx + dy * dy < cursorRadiusSq) {
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(n.x, n.y);
            hasCursorLines = true;
          }
        }
        if (hasCursorLines) {
          ctx.strokeStyle = `rgba(${rgb}, ${isDark ? 0.28 : 0.22})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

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
        ctx.strokeStyle = `rgba(${rgb}, ${rip.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Батчинг всех узлов в 2 вызова fill()
      const nearNodes = [];
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        if (mouse.active) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          if (dx * dx + dy * dy < cursorRadiusSq) {
            nearNodes.push(n);
            continue;
          }
        }
        ctx.moveTo(n.x + n.radius, n.y);
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      }
      ctx.fillStyle = `rgba(${rgb}, ${isDark ? 0.28 : 0.22})`;
      ctx.fill();

      if (nearNodes.length > 0) {
        ctx.beginPath();
        for (let i = 0; i < nearNodes.length; i += 1) {
          const n = nearNodes[i];
          const r = n.radius + 1.1;
          ctx.moveTo(n.x + r, n.y);
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(${rgb}, ${isDark ? 0.62 : 0.52})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };

    const handleVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden) {
        cancelAnimationFrame(animId);
      } else if (!prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    draw();

    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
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
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
