import { ReactNode } from 'react';

interface SectionProps {
  children: ReactNode;
  id?: string;
  variant?: 'light' | 'white' | 'dark';
  className?: string;
  containerClassName?: string;
  autoContain?: boolean;
}

export function Section({
  children,
  id,
  variant = 'light',
  className = '',
  containerClassName = '',
  autoContain = false,
}: SectionProps) {
  const variantClasses = {
    light: 'bg-surface-light text-slate-900',
    white: 'bg-surface-card text-slate-900',
    dark: 'bg-metallic-navy text-white',
  }[variant];

  return (
    <section
      id={id}
      className={`relative py-16 md:py-24 ${variantClasses} ${autoContain ? 'cv-auto' : ''} ${className}`}
    >
      <div className={`mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 ${containerClassName}`}>
        {children}
      </div>
    </section>
  );
}
