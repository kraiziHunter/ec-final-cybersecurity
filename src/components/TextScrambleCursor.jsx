import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const BLOCKED_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'OPTION', 'SCRIPT', 'STYLE']);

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

function isCodeTextNode(node) {
  let el = node.parentElement;
  let isCode = false;

  while (el) {
    if (BLOCKED_TAGS.has(el.tagName) || el.dataset?.noScramble === 'true') {
      return false;
    }
    if (
      el.tagName === 'CODE' ||
      el.tagName === 'PRE' ||
      el.classList?.contains('font-mono')
    ) {
      isCode = true;
    }
    el = el.parentElement;
  }

  if (isCode) return true;

  const parent = node.parentElement;
  if (parent) {
    const font = window.getComputedStyle(parent).fontFamily || '';
    if (/jetbrains mono|monospace/i.test(font)) return true;
  }

  return false;
}

function distToRect(x, y, rect) {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

export default function TextScrambleCursor() {
  const { pathname } = useLocation();

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return undefined;

    const originals = new WeakMap();
    const activeTimers = new Map();
    let lastTick = 0;

    const restoreNode = (node) => {
      const timer = activeTimers.get(node);
      if (timer) {
        clearTimeout(timer);
        activeTimers.delete(node);
      }
      if (originals.has(node) && node.isConnected) {
        const orig = originals.get(node);
        if (node.nodeValue !== orig) {
          node.nodeValue = orig;
        }
      }
    };

    const restoreAll = () => {
      activeTimers.forEach((timer, node) => {
        clearTimeout(timer);
        if (originals.has(node) && node.isConnected) {
          node.nodeValue = originals.get(node);
        }
      });
      activeTimers.clear();
    };

    const handleMouseMove = (e) => {
      const now = performance.now();
      if (now - lastTick < 55) return;
      lastTick = now;

      const caret = getCaretInfo(e.clientX, e.clientY);
      if (!caret) return;

      const { node, offset } = caret;
      if (!node || !node.isConnected || !isCodeTextNode(node)) return;

      if (!originals.has(node)) {
        originals.set(node, node.nodeValue || '');
      }
      const originalText = originals.get(node);
      if (!originalText || originalText.trim().length < 2) return;

      // Проверяем символы рядом с позицией курсора в радиусе 10px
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
          // Игнорируем некорректные диапазоны при быстром скролле
        }
      }

      if (nearIndices.length === 0) return;

      const chars = originalText.split('');
      const idx = nearIndices[0];
      // Ищем ближайшего соседа для обмена местами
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

      const swappedText = chars.join('');
      if (node.nodeValue !== swappedText) {
        node.nodeValue = swappedText;
      }

      const prevTimer = activeTimers.get(node);
      if (prevTimer) clearTimeout(prevTimer);
      activeTimers.set(
        node,
        setTimeout(() => restoreNode(node), 260)
      );
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', restoreAll, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', restoreAll);
      restoreAll();
    };
  }, [pathname]);

  return null;
}
