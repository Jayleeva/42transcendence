import { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline';
};

export default function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'w-full rounded-lg px-4 py-3 font-semibold transition-colors cursor-pointer';
  const styles = {
    primary: 'bg-brand text-white hover:brightness-90',
    outline: 'border border-brand text-brand hover:bg-brand/10',
  };

  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
