import { ReactNode, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { isFinePointer } from '../lib/motion';
import { TransitionLink } from './TransitionLink';

interface ButtonProps {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'outline-light' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
  disabled?: boolean;
  className?: string;
  download?: boolean | string;
  target?: string;
  rel?: string;
}

export function Button({
  children,
  to,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  magnetic = false,
  disabled = false,
  className = '',
  download,
  target,
  rel,
}: ButtonProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const variantClasses = {
    primary:
      'bg-amber-500 text-navy-950 font-semibold hover:bg-amber-400 shadow-[var(--shadow-glow-amber)]',
    secondary: 'bg-navy-900 text-white font-semibold hover:bg-navy-800',
    outline:
      'border border-slate-300 bg-white text-navy-900 font-semibold hover:border-navy-900 hover:bg-slate-100',
    'outline-light':
      'border border-white/25 bg-white/10 text-white font-semibold hover:bg-white/20',
    ghost: 'text-navy-900 font-medium hover:bg-slate-200/60',
  }[variant];

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm rounded-xl',
    md: 'px-5 py-2.5 text-sm rounded-xl',
    lg: 'px-7 py-3.5 text-base rounded-2xl',
  }[size];

  const baseClasses = `inline-flex items-center justify-center gap-2 transition-[background-color,border-color,color] duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${className}`;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!magnetic || reduceMotion || !isFinePointer() || !ref.current) return;
    const el = ref.current;
    const rect = el.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left - rect.width / 2) * 0.14);
    const y = Math.round((e.clientY - rect.top - rect.height / 2) * 0.14);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  const wrapperClass =
    magnetic && !reduceMotion
      ? 'inline-flex transition-transform duration-200 ease-out'
      : 'inline-flex';

  if (to) {
    return (
      <span
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={wrapperClass}
      >
        <TransitionLink to={to} onClick={onClick} className={baseClasses}>
          {children}
        </TransitionLink>
      </span>
    );
  }

  if (href) {
    return (
      <span
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={wrapperClass}
      >
        <a
          href={href}
          onClick={onClick}
          className={baseClasses}
          download={download}
          target={target}
          rel={rel}
        >
          {children}
        </a>
      </span>
    );
  }

  return (
    <span
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={wrapperClass}
    >
      <button type={type} onClick={onClick} disabled={disabled} className={baseClasses}>
        {children}
      </button>
    </span>
  );
}
