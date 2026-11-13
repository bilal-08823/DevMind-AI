import React, { forwardRef } from 'react';

export const Input = forwardRef(
  (
    {
      label,
      error,
      helperText,
      icon: Icon,
      type = 'text',
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]"
          >
            {label}
          </label>
        )}
        <div className="relative rounded-lg">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94A3B8]">
              <Icon className="h-4 w-4" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            className={`w-full rounded-lg bg-[#151E30] border ${
              error ? 'border-red-500/80 focus:border-red-500' : 'border-[#1E293B] focus:border-indigo-500'
            } text-[#F8FAFC] placeholder-slate-500 text-sm px-3.5 py-2.5 transition-all duration-150 focus:outline-none focus:ring-1 ${
              error ? 'focus:ring-red-500' : 'focus:ring-indigo-500'
            } ${Icon ? 'pl-10' : ''} ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
        {!error && helperText && (
          <p className="text-xs text-[#94A3B8]">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
