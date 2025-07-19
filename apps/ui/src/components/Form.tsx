import React from 'react';
import { cn } from '../utils/cn';
import { BaseComponentProps } from '../utils/types';

export interface FormProps extends BaseComponentProps {
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  noValidate?: boolean;
}

export interface FormFieldProps extends BaseComponentProps {
  label?: string;
  error?: string;
  required?: boolean;
  description?: string;
}

export interface FormGroupProps extends BaseComponentProps {
  direction?: 'row' | 'column';
  spacing?: 'sm' | 'md' | 'lg';
}

const Form = React.forwardRef<HTMLFormElement, FormProps>(
  ({ className, onSubmit, noValidate, children, ...props }, ref) => {
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
      if (onSubmit) {
        event.preventDefault();
        onSubmit(event);
      }
    };

    return (
      <form
        ref={ref}
        className={cn('space-y-4', className)}
        onSubmit={handleSubmit}
        noValidate={noValidate}
        {...props}
      >
        {children}
      </form>
    );
  }
);

Form.displayName = 'Form';

const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  ({ className, label, error, required, description, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('space-y-2', className)} {...props}>
        {label && (
          <label className="block text-sm font-medium text-foreground">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        {children}
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        {error && (
          <p className="text-sm text-red-600 flex items-center">
            <span className="mr-1">⚠</span>
            {error}
          </p>
        )}
      </div>
    );
  }
);

FormField.displayName = 'FormField';

const FormGroup = React.forwardRef<HTMLDivElement, FormGroupProps>(
  ({ className, direction = 'column', spacing = 'md', children, ...props }, ref) => {
    const spacingClasses = {
      sm: direction === 'row' ? 'space-x-2' : 'space-y-2',
      md: direction === 'row' ? 'space-x-4' : 'space-y-4',
      lg: direction === 'row' ? 'space-x-6' : 'space-y-6',
    };

    const directionClasses = {
      row: 'flex flex-row items-end',
      column: 'flex flex-col',
    };

    return (
      <div
        ref={ref}
        className={cn(directionClasses[direction], spacingClasses[spacing], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

FormGroup.displayName = 'FormGroup';

const FormActions = React.forwardRef<HTMLDivElement, BaseComponentProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center justify-end space-x-2 pt-4 border-t', className)}
      {...props}
    >
      {children}
    </div>
  )
);

FormActions.displayName = 'FormActions';

export { Form, FormField, FormGroup, FormActions };
