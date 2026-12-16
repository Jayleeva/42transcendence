// test champs a remplir 

import { InputHTMLAttributes } from 'react';
import DatePicker from './DatePicker';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  variant?: 'primary' | 'disabled';
  onDateChange?: (value: string) => void;
};

export default function Input({ 
  label,
  id,
  name,
  variant = 'primary',
  disabled,
  className = '',
  onDateChange,
  ...props 
  }: InputProps) {

  const isDisabled = disabled || variant === 'disabled';

  return (
    <div className="flex flex-col gap-1">
      <label 
        htmlFor={id} 
        className={`text-sm font-medium ${isDisabled ? 'text-slate-400 cursor-not-allowed' : 'text-slate-900'}`}
      >
        {label}
      </label>

      {props.type === 'date' ? (
        <DatePicker
          id={id ?? ''}
          name={name ?? ''}
          value={typeof props.value === 'string' ? props.value : undefined}
          onChange={onDateChange}
          disabled={isDisabled}
        />
      ) : (
        <input
          id={id}
          name={name}
          disabled={isDisabled}
          className={`rounded-lg border border-slate-300 px-4 py-3 focus:border-black focus:outline-none disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 ${className}`}
          {...props}
        />
      )}
    </div>
  );
}