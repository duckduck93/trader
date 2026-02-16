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
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const show = useCallback(() => {
    if (delay > 0) {
      timerRef.current = setTimeout(() => setVisible(true), delay);
    } else {
      setVisible(true);
    }
  }, [delay]);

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
      className={`relative inline-flex ${className ?? ''}`}
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      {children}
      {visible && (
        <div
          className={`absolute left-1/2 top-full z-50 mt-1.5 -translate-x-1/2 rounded-md px-3 py-2 text-xs leading-relaxed ${
            hasDelay ? 'whitespace-normal' : 'whitespace-nowrap'
          }`}
          style={{
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            maxWidth: maxWidth ? `${maxWidth}px` : '320px',
            minWidth: hasDelay ? '180px' : undefined,
          }}
        >
          {content}
        </div>
      )}
    </div>
  );
}
