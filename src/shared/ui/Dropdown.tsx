import { useEffect, useRef, useState, type ReactNode } from 'react';

interface DropdownProps {
  trigger: ReactNode;
  children: ReactNode;
  align?: 'left' | 'right';
}

export function Dropdown({ trigger, children, align = 'left' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      {open && (
        <div
          className={`absolute top-full mt-1.5 z-50 min-w-[160px] rounded-lg border p-1.5 shadow-xl ${align === 'right' ? 'right-0' : 'left-0'}`}
          style={{
            background: 'var(--bg-secondary)',
            borderColor: 'var(--border-color)',
          }}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function DropdownItem({
  children,
  onClick,
  active,
}: {
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      className={`w-full text-left px-3 py-1.5 text-sm cursor-pointer transition-colors rounded-md ${
        active
          ? 'text-[var(--accent-color)] bg-[var(--accent-color)]/10'
          : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
