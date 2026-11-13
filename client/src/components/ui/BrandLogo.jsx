import React from 'react';

export const BrandLogo = ({
  className = 'h-8 w-8',
  imgClassName = 'h-full w-full object-cover',
  rounded = 'rounded-full',
  showText = false,
  textClassName = 'font-bold text-lg tracking-tight text-[#F8FAFC]',
}) => {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`relative ${rounded} overflow-hidden shadow-md shadow-cyan-500/20 border border-cyan-500/30 flex items-center justify-center bg-[#0B1020] flex-shrink-0 ${className}`}
      >
        <img
          src="/devmind-logo.webp"
          alt="DevMind AI"
          className={imgClassName}
        />
        <div className={`absolute inset-0 ring-1 ring-inset ring-white/10 ${rounded} pointer-events-none`} />
      </div>
      {showText && (
        <span className={textClassName}>
          DevMind<span className="text-[#6366F1]">.AI</span>
        </span>
      )}
    </div>
  );
};
