import React from 'react';
import { cn } from '../utils/cn';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  variant?: 'default' | 'required' | 'optional';
  size?: 'sm' | 'md' | 'lg';
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, variant = 'default', size = 'md', children, ...props }, ref) => {
    const sizeClasses = {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-base',
    };

    const variantClasses = {
      default: '',
      required: 'after:content-["*"] after:text-red-500 after:ml-1',
      optional:
        'after:content-["(optional)"] after:text-muted-foreground after:ml-2 after:font-normal',
    };

    return (
      <label
        ref={ref}
        className={cn(
          'block font-medium text-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {children}
      </label>
    );
  }
);

Label.displayName = 'Label';

export { Label };
