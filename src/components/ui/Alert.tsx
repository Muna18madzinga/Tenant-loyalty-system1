import { cn } from '../../lib/utils';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

const AlertVariants = {
  default: 'bg-blue-50 text-blue-800',
  destructive: 'bg-red-50 text-red-800',
  warning: 'bg-amber-50 text-amber-800',
  success: 'bg-green-50 text-green-800',
} as const;

const AlertIcons = {
  default: <Info className="h-4 w-4" />,
  destructive: <XCircle className="h-4 w-4" />,
  warning: <AlertTriangle className="h-4 w-4" />,
  success: <CheckCircle2 className="h-4 w-4" />,
} as const;

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof AlertVariants;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function Alert({
  className,
  variant = 'default',
  icon,
  title,
  description,
  action,
  children,
  ...props
}: AlertProps) {
  const alertIcon = icon || AlertIcons[variant];
  
  return (
    <div
      className={cn(
        'rounded-lg p-4 text-sm',
        AlertVariants[variant],
        className
      )}
      {...props}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0 mt-0.5">
          {alertIcon && React.cloneElement(alertIcon, {
            className: cn('h-5 w-5', alertIcon.props.className)
          })}
        </div>
        <div className="ml-3 flex-1">
          {title && <h3 className="font-medium">{title}</h3>}
          {description && <div className="mt-1">{description}</div>}
          {children}
        </div>
        {action && <div className="ml-4">{action}</div>}
      </div>
    </div>
  );
}

export function AlertTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('font-medium leading-none tracking-tight', className)}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <div
      className={cn('text-sm [&_p]:leading-relaxed', className)}
      {...props}
    />
  );
}
