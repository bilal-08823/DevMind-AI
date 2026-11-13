import React from 'react';

export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={`animate-pulse bg-[#1E293B]/60 rounded-md ${className}`}
      {...props}
    />
  );
};
