const shimmerBar = 'rounded bg-neutral-200/80 shimmer';

type SkeletonVariant = 'default' | 'card' | 'circle' | 'title' | 'text' | 'button';

interface LoadingSkeletonProps {
  className?: string;
  variant?: SkeletonVariant;
}

const LoadingSkeleton = ({ className = '', variant = 'default' }: LoadingSkeletonProps) => {
  const variants: Record<SkeletonVariant, string> = {
    default: 'h-4 w-full',
    card: 'h-32 w-full',
    circle: 'h-12 w-12 rounded-full',
    title: 'h-8 w-3/4',
    text: 'h-4 w-full',
    button: 'h-10 w-24',
  };

  return <div className={`${shimmerBar} ${variants[variant]} ${className}`} />;
};

export const SkeletonCard = () => (
  <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
    <div className="flex items-center gap-4 mb-4">
      <div className={`${shimmerBar} w-12 h-12 rounded-cp-md`} />
      <div className="flex-1 space-y-2">
        <div className={`${shimmerBar} h-4 w-3/4`} />
        <div className={`${shimmerBar} h-3 w-1/2`} />
      </div>
    </div>
    <div className={`${shimmerBar} h-8 w-1/2 mb-2`} />
    <div className={`${shimmerBar} h-4 w-2/3`} />
  </div>
);

interface SkeletonTableProps {
  rows?: number;
}

export const SkeletonTable = ({ rows = 5 }: SkeletonTableProps) => (
  <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
    <div className={`${shimmerBar} h-6 w-1/3 mb-4`} />
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`${shimmerBar} h-4 w-full`} />
      ))}
    </div>
  </div>
);

export default LoadingSkeleton;
