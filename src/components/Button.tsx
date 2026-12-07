import { ReactNode, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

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
  download?: boolean;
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
}: ButtonProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reduceMotion = useReducedMotion();

  const variantClasses = {
    primary:
      'bg-amber-500 text-navy-950 font-semibold hover:bg-amber-400 shadow-[var(--shadow-glow-amber)]',
    secondary: 'bg-navy-900 text-white font-semibold hover:bg-navy-800',
    outline:
      'border border-slate-300 bg-white text-navy-900 font-semibold hover:border-navy-900 hover:bg-slate-100',
    'outline-light':
      'border border-white/30 bg-white/10 text-white font-semibold backdrop-blur-sm hover:bg-white/20',
    ghost: 'text-navy-900 font-medium hover:bg-slate-200/60',
  }[variant];

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm rounded-xl',
    md: 'px-5 py-2.5 text-sm rounded-xl',
    lg: 'px-7 py-3.5 text-base rounded-2xl',
  }[size];

  const baseClasses = `inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${className}`;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!magnetic || reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const innerStyle =
    magnetic && !reduceMotion
      ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`, transition: 'transform 0.18s ease-out' }
      : undefined;

  if (to) {
    return (
      <span
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={innerStyle}
        className="inline-flex"
      >
        <Link to={to} className={baseClasses}>
          {children}
        </Link>
      </span>
    );
  }

  if (href) {
    return (
      <span
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={innerStyle}
        className="inline-flex"
      >
        <a href={href} className={baseClasses} download={download}>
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
      style={innerStyle}
      className="inline-flex"
    >
      <button type={type} onClick={onClick} disabled={disabled} className={baseClasses}>
        {children}
      </button>
    </span>
  );
}
