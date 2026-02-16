import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'ghost';
  size?: 'sm' | 'md';
  active?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'default',
  size = 'md',
  active = false,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-md font-medium transition-all duration-150 cursor-pointer select-none';
  const sizes = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3.5 py-2 text-sm',
  };
  const variants = {
    default: active
      ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]',
    primary: 'bg-[var(--accent-color)] text-white hover:opacity-90',
    ghost: active
      ? 'text-[var(--text-primary)] bg-[var(--bg-tertiary)]'
      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
  };

  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
