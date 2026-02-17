import { createPortal } from 'react-dom';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  delay?: number;
  maxWidth?: number;
  className?: string;
}

export function Tooltip({ content, children, delay = 0, maxWidth, className }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 6,
      left: rect.left + rect.width / 2,
    });
  }, []);

  const show = useCallback(() => {
    if (delay > 0) {
      timerRef.current = setTimeout(() => {
        updatePosition();
        setVisible(true);
      }, delay);
    } else {
      updatePosition();
      setVisible(true);
    }
  }, [delay, updatePosition]);

  const hide = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const hasDelay = delay > 0;

  return (
    <div
      ref={triggerRef}
      className={`inline-flex ${className ?? ''}`}
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      {children}
      {visible && position && createPortal(
        <div
          className={`fixed z-[9999] -translate-x-1/2 rounded-md px-3 py-2 text-xs leading-relaxed ${
            hasDelay ? 'whitespace-normal' : 'whitespace-nowrap'
          }`}
          style={{
            top: position.top,
            left: position.left,
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            maxWidth: maxWidth ? `${maxWidth}px` : '320px',
            minWidth: hasDelay ? '180px' : undefined,
            pointerEvents: 'none',
          }}
        >
          {content}
        </div>,
        document.body,
      )}
    </div>
  );
}
