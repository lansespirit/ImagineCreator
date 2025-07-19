import React from 'react';
import {
  useForm,
  useController,
  type UseFormProps,
  type FieldPath,
  type Control,
  type FieldValues,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodSchema, ZodType } from 'zod';
import { cn } from '../utils/cn';
import { BaseComponentProps } from '../utils/types';

// Enhanced form context
interface FormContextValue<T extends FieldValues> {
  control: Control<T>;
  formState: {
    errors: any;
    isSubmitting: boolean;
    isValid: boolean;
    isDirty: boolean;
    isLoading: boolean;
  };
}

const FormContext = React.createContext<FormContextValue<any> | null>(null);

// Hook to access form context
export const useFormContext = <T extends FieldValues>() => {
  const context = React.useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within a ValidatedForm');
  }
  return context as FormContextValue<T>;
};

// Enhanced form props with Zod validation
export interface ValidatedFormProps<T extends FieldValues> extends BaseComponentProps {
  schema: ZodSchema<T>;
  defaultValues?: UseFormProps<T>['defaultValues'];
  onSubmit: (data: T) => void | Promise<void>;
  onError?: (errors: any) => void;
  mode?: 'onChange' | 'onBlur' | 'onSubmit' | 'onTouched' | 'all';
  reValidateMode?: 'onChange' | 'onBlur' | 'onSubmit';
  shouldFocusError?: boolean;
  shouldUnregister?: boolean;
  shouldUseNativeValidation?: boolean;
  criteriaMode?: 'firstError' | 'all';
  delayError?: number;
}

// Enhanced form component with Zod validation
export function ValidatedForm<T extends FieldValues>({
  schema,
  defaultValues,
  onSubmit,
  onError,
  mode = 'onChange',
  reValidateMode = 'onChange',
  shouldFocusError = true,
  shouldUnregister = false,
  shouldUseNativeValidation = false,
  criteriaMode = 'firstError',
  delayError,
  className,
  children,
  ...props
}: ValidatedFormProps<T>) {
  const form = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
    mode,
    reValidateMode,
    shouldFocusError,
    shouldUnregister,
    shouldUseNativeValidation,
    criteriaMode,
    delayError,
  });

  const { control, handleSubmit, formState } = form;

  const handleFormSubmit = async (data: T) => {
    try {
      await onSubmit(data);
    } catch (error) {
      if (onError) {
        onError(error);
      }
    }
  };

  const contextValue: FormContextValue<T> = {
    control,
    formState,
  };

  return (
    <FormContext.Provider value={contextValue}>
      <form
        className={cn('space-y-6', className)}
        onSubmit={handleSubmit(handleFormSubmit)}
        noValidate
        {...props}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}

// Enhanced form field props
export interface ValidatedFormFieldProps<T extends FieldValues> extends BaseComponentProps {
  name: FieldPath<T>;
  label?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  children: (field: {
    value: any;
    onChange: (value: any) => void;
    onBlur: () => void;
    name: string;
    error?: string;
    disabled?: boolean;
  }) => React.ReactNode;
}

// Enhanced form field component
export function ValidatedFormField<T extends FieldValues>({
  name,
  label,
  description,
  required,
  disabled,
  className,
  children,
  ...props
}: ValidatedFormFieldProps<T>) {
  const { control, formState } = useFormContext<T>();

  const {
    field: { value, onChange, onBlur, name: fieldName },
    fieldState: { error },
  } = useController({
    name,
    control,
    disabled,
  });

  const fieldProps = {
    value,
    onChange,
    onBlur,
    name: fieldName,
    error: error?.message,
    disabled,
  };

  return (
    <div className={cn('space-y-2', className)} {...props}>
      {label && (
        <label htmlFor={fieldName} className="block text-sm font-medium text-foreground">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children(fieldProps)}
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {error && (
        <p className="text-sm text-red-600 flex items-center">
          <span className="mr-1">⚠</span>
          {error.message}
        </p>
      )}
    </div>
  );
}

// Form actions component for validated forms
export interface ValidatedFormActionsProps extends BaseComponentProps {
  submitText?: string;
  cancelText?: string;
  onCancel?: () => void;
  submitVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  cancelVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  showCancel?: boolean;
  submitDisabled?: boolean;
  cancelDisabled?: boolean;
}

export function ValidatedFormActions({
  submitText = 'Submit',
  cancelText = 'Cancel',
  onCancel,
  submitVariant = 'default',
  cancelVariant = 'outline',
  showCancel = true,
  submitDisabled,
  cancelDisabled,
  className,
  children,
  ...props
}: ValidatedFormActionsProps) {
  const { formState } = useFormContext();
  const { isSubmitting, isValid } = formState;

  return (
    <div
      className={cn('flex items-center justify-end space-x-2 pt-6 border-t', className)}
      {...props}
    >
      {children}
      {showCancel && onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={cancelDisabled || isSubmitting}
          className={cn(
            'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
            cancelVariant === 'outline' &&
              'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
            cancelVariant === 'secondary' &&
              'bg-secondary text-secondary-foreground hover:bg-secondary/80',
            cancelVariant === 'ghost' && 'hover:bg-accent hover:text-accent-foreground',
            'h-10 px-4 py-2'
          )}
        >
          {cancelText}
        </button>
      )}
      <button
        type="submit"
        disabled={submitDisabled || isSubmitting || !isValid}
        className={cn(
          'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          submitVariant === 'default' && 'bg-primary text-primary-foreground hover:bg-primary/90',
          submitVariant === 'destructive' &&
            'bg-destructive text-destructive-foreground hover:bg-destructive/90',
          submitVariant === 'outline' &&
            'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
          submitVariant === 'secondary' &&
            'bg-secondary text-secondary-foreground hover:bg-secondary/80',
          submitVariant === 'ghost' && 'hover:bg-accent hover:text-accent-foreground',
          'h-10 px-4 py-2'
        )}
      >
        {isSubmitting ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Loading...
          </div>
        ) : (
          submitText
        )}
      </button>
    </div>
  );
}

// Input component that works with validated forms
export interface ValidatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const ValidatedInput = React.forwardRef<HTMLInputElement, ValidatedInputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-red-500 focus-visible:ring-red-500',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

ValidatedInput.displayName = 'ValidatedInput';

// Textarea component that works with validated forms
export interface ValidatedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const ValidatedTextarea = React.forwardRef<HTMLTextAreaElement, ValidatedTextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-red-500 focus-visible:ring-red-500',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

ValidatedTextarea.displayName = 'ValidatedTextarea';

// Select component that works with validated forms
export interface ValidatedSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  options?: Array<{ value: string; label: string; disabled?: boolean }>;
  placeholder?: string;
}

export const ValidatedSelect = React.forwardRef<HTMLSelectElement, ValidatedSelectProps>(
  ({ className, error, options, placeholder, children, ...props }, ref) => {
    return (
      <select
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-red-500 focus-visible:ring-red-500',
          className
        )}
        ref={ref}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options?.map(option => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
        {children}
      </select>
    );
  }
);

ValidatedSelect.displayName = 'ValidatedSelect';

// Checkbox component that works with validated forms
export interface ValidatedCheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const ValidatedCheckbox = React.forwardRef<HTMLInputElement, ValidatedCheckboxProps>(
  ({ className, error, label, ...props }, ref) => {
    return (
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          className={cn(
            'h-4 w-4 rounded border border-input bg-background text-primary focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-red-500 focus:ring-red-500',
            className
          )}
          ref={ref}
          {...props}
        />
        {label && (
          <label
            htmlFor={props.id}
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

ValidatedCheckbox.displayName = 'ValidatedCheckbox';

// Form state indicators
export interface FormStateIndicatorProps extends BaseComponentProps {
  showSubmitting?: boolean;
  showValid?: boolean;
  showDirty?: boolean;
  submittingText?: string;
  validText?: string;
  dirtyText?: string;
}

export function FormStateIndicator({
  showSubmitting = true,
  showValid = false,
  showDirty = false,
  submittingText = 'Submitting...',
  validText = 'Form is valid',
  dirtyText = 'Form has unsaved changes',
  className,
  ...props
}: FormStateIndicatorProps) {
  const { formState } = useFormContext();
  const { isSubmitting, isValid, isDirty } = formState;

  if (!showSubmitting && !showValid && !showDirty) {
    return null;
  }

  return (
    <div className={cn('flex items-center space-x-2 text-sm', className)} {...props}>
      {showSubmitting && isSubmitting && (
        <div className="flex items-center text-blue-600">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
          {submittingText}
        </div>
      )}
      {showValid && isValid && !isSubmitting && (
        <div className="flex items-center text-green-600">
          <span className="mr-1">✓</span>
          {validText}
        </div>
      )}
      {showDirty && isDirty && !isSubmitting && (
        <div className="flex items-center text-yellow-600">
          <span className="mr-1">●</span>
          {dirtyText}
        </div>
      )}
    </div>
  );
}

// Export all components
export {
  ValidatedForm,
  ValidatedFormField,
  ValidatedFormActions,
  ValidatedInput,
  ValidatedTextarea,
  ValidatedSelect,
  ValidatedCheckbox,
  FormStateIndicator,
  useFormContext,
};
