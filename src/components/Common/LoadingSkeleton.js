import React from 'react';

const LoadingSkeleton = ({ className = '', variant = 'default' }) => {
  const baseClasses = "rounded bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 bg-[length:200%_100%] animate-shimmer";
  
  const variants = {
    default: "h-4 w-full",
    card: "h-32 w-full",
    circle: "h-12 w-12 rounded-full",
    title: "h-8 w-3/4",
    text: "h-4 w-full",
    button: "h-10 w-24"
  };
  
  return (
    <div className={`${baseClasses} ${variants[variant]} ${className}`} />
  );
};

export const SkeletonCard = () => (
  <div className="
    bg-white rounded-xl shadow-sm border border-neutral-200 p-6
    animate-pulse
  ">
    <div className="flex items-center gap-4 mb-4">
      {/* Animated gradient shimmer icon */}
      <div className="
        w-12 h-12 rounded-xl
        bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200
        bg-[length:200%_100%]
        animate-shimmer
      " />
      <div className="flex-1 space-y-2">
        <div className="
          h-4 rounded
          bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200
          bg-[length:200%_100%]
          animate-shimmer
          w-3/4
        " />
        <div className="
          h-3 rounded
          bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200
          bg-[length:200%_100%]
          animate-shimmer
          w-1/2
        " />
      </div>
    </div>
    <div className="
      h-8 rounded
      bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200
      bg-[length:200%_100%]
      animate-shimmer
      w-1/2
      mb-2
    " />
    <div className="
      h-4 rounded
      bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200
      bg-[length:200%_100%]
      animate-shimmer
      w-2/3
    " />
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
    <div className="
      h-6 rounded mb-4
      bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200
      bg-[length:200%_100%]
      animate-shimmer
      w-1/3
    " />
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="
          h-4 rounded
          bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200
          bg-[length:200%_100%]
          animate-shimmer
        " />
      ))}
    </div>
  </div>
);

export default LoadingSkeleton;

