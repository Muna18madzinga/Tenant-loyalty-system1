import { cn } from '../../lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingSpinner = ({ size = 'md', className }: LoadingSpinnerProps) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  return (
    <div className={cn('relative', sizeClasses[size], className)}>
      <div
        className={cn(
          'absolute inset-0 rounded-full border-2 border-gray-200',
          size === 'sm' ? 'border-t-2' : size === 'md' ? 'border-t-2' : 'border-t-3'
        )}
      />
      <div
        className={cn(
          'absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin',
          size === 'sm' ? 'border-t-2' : size === 'md' ? 'border-t-2' : 'border-t-3'
        )}
      />
    </div>
  );
};

export default LoadingSpinner;
