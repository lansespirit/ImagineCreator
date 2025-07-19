import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { z } from 'zod';
import {
  ValidatedForm,
  ValidatedFormField,
  ValidatedFormActions,
  ValidatedInput,
  ValidatedTextarea,
  ValidatedSelect,
  ValidatedCheckbox,
  FormStateIndicator,
  useFormContext,
} from '../ValidatedForm';

// Test schema
const testSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  age: z.number().min(18, 'Must be at least 18 years old'),
  bio: z.string().max(100, 'Bio must be less than 100 characters').optional(),
  role: z.enum(['user', 'admin'], { required_error: 'Role is required' }),
  acceptTerms: z.boolean().refine(val => val === true, 'Must accept terms'),
});

type TestFormData = z.infer<typeof testSchema>;

// Mock form component for testing
function TestForm({
  onSubmit,
  onError,
  defaultValues,
  mode = 'onChange',
}: {
  onSubmit: (data: TestFormData) => void;
  onError?: (errors: any) => void;
  defaultValues?: Partial<TestFormData>;
  mode?: 'onChange' | 'onBlur' | 'onSubmit' | 'onTouched' | 'all';
}) {
  return (
    <ValidatedForm
      schema={testSchema}
      onSubmit={onSubmit}
      onError={onError}
      defaultValues={defaultValues}
      mode={mode}
    >
      <ValidatedFormField name="name" label="Name" required>
        {({ value, onChange, onBlur, error, name }) => (
          <ValidatedInput
            id={name}
            name={name}
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}
            error={error}
            placeholder="Enter your name"
          />
        )}
      </ValidatedFormField>

      <ValidatedFormField name="email" label="Email" required>
        {({ value, onChange, onBlur, error, name }) => (
          <ValidatedInput
            id={name}
            name={name}
            type="email"
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}
            error={error}
            placeholder="Enter your email"
          />
        )}
      </ValidatedFormField>

      <ValidatedFormField name="age" label="Age" required>
        {({ value, onChange, onBlur, error, name }) => (
          <ValidatedInput
            id={name}
            name={name}
            type="number"
            value={value || ''}
            onChange={e => onChange(parseInt(e.target.value) || 0)}
            onBlur={onBlur}
            error={error}
            placeholder="Enter your age"
          />
        )}
      </ValidatedFormField>

      <ValidatedFormField name="bio" label="Bio" description="Tell us about yourself">
        {({ value, onChange, onBlur, error, name }) => (
          <ValidatedTextarea
            id={name}
            name={name}
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}
            error={error}
            placeholder="Enter your bio"
          />
        )}
      </ValidatedFormField>

      <ValidatedFormField name="role" label="Role" required>
        {({ value, onChange, onBlur, error, name }) => (
          <ValidatedSelect
            id={name}
            name={name}
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}
            error={error}
            placeholder="Select a role"
            options={[
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
        )}
      </ValidatedFormField>

      <ValidatedFormField name="acceptTerms" label="Accept Terms">
        {({ value, onChange, onBlur, error, name }) => (
          <ValidatedCheckbox
            id={name}
            name={name}
            checked={value || false}
            onChange={e => onChange(e.target.checked)}
            onBlur={onBlur}
            error={error}
            label="I accept the terms and conditions"
          />
        )}
      </ValidatedFormField>

      <FormStateIndicator showSubmitting={true} showValid={true} showDirty={true} />

      <ValidatedFormActions submitText="Submit" cancelText="Cancel" onCancel={() => {}} />
    </ValidatedForm>
  );
}

// Component to test form context
function FormContextTest() {
  const { formState } = useFormContext<TestFormData>();

  return (
    <div>
      <div data-testid="form-valid">{formState.isValid ? 'valid' : 'invalid'}</div>
      <div data-testid="form-dirty">{formState.isDirty ? 'dirty' : 'clean'}</div>
      <div data-testid="form-submitting">{formState.isSubmitting ? 'submitting' : 'idle'}</div>
    </div>
  );
}

describe('ValidatedForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render form with all fields', () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      expect(screen.getByRole('textbox', { name: /name/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
      expect(screen.getByRole('spinbutton', { name: /age/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /bio/i })).toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: /role/i })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: /accept terms/i })).toBeInTheDocument();
    });

    it('should render form actions', () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      expect(screen.getByText('Submit')).toBeInTheDocument();
      expect(screen.getByText('Cancel')).toBeInTheDocument();
    });

    it('should render field descriptions', () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      expect(screen.getByText('Tell us about yourself')).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it.skip('should show validation errors for required fields', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} mode="onSubmit" />);

      // Try to submit without filling required fields
      const submitButton = screen.getByText('Submit');
      await act(async () => {
        fireEvent.click(submitButton);
      });

      // Wait for validation errors to appear
      await waitFor(
        () => {
          expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('should validate email format', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      const emailInput = screen.getByRole('textbox', { name: /email/i });
      await act(async () => {
        fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
        fireEvent.blur(emailInput);
      });

      await waitFor(() => {
        expect(screen.getByText('Invalid email format')).toBeInTheDocument();
      });
    });

    it('should validate minimum age', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      const ageInput = screen.getByRole('spinbutton', { name: /age/i });
      await act(async () => {
        fireEvent.change(ageInput, { target: { value: '16' } });
        fireEvent.blur(ageInput);
      });

      await waitFor(() => {
        expect(screen.getByText('Must be at least 18 years old')).toBeInTheDocument();
      });
    });

    it('should validate bio length', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      const bioInput = screen.getByRole('textbox', { name: /bio/i });
      await act(async () => {
        fireEvent.change(bioInput, {
          target: { value: 'A'.repeat(101) }, // 101 characters
        });
        fireEvent.blur(bioInput);
      });

      await waitFor(() => {
        expect(screen.getByText('Bio must be less than 100 characters')).toBeInTheDocument();
      });
    });

    it('should clear validation errors when field becomes valid', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      const nameInput = screen.getByRole('textbox', { name: /name/i });

      // First, trigger an error
      await act(async () => {
        fireEvent.change(nameInput, { target: { value: 'a' } });
        fireEvent.blur(nameInput);
      });

      await waitFor(() => {
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
      });

      // Then, fix the error
      await act(async () => {
        fireEvent.change(nameInput, { target: { value: 'John Doe' } });
        fireEvent.blur(nameInput);
      });

      await waitFor(() => {
        expect(screen.queryByText('Name must be at least 2 characters')).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    it('should submit form with valid data', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      // Fill in all required fields with valid data
      await act(async () => {
        fireEvent.change(screen.getByRole('textbox', { name: /name/i }), {
          target: { value: 'John Doe' },
        });
        fireEvent.change(screen.getByRole('textbox', { name: /email/i }), {
          target: { value: 'john@example.com' },
        });
        fireEvent.change(screen.getByRole('spinbutton', { name: /age/i }), {
          target: { value: '25' },
        });
        fireEvent.change(screen.getByRole('textbox', { name: /bio/i }), {
          target: { value: 'Software developer' },
        });
        fireEvent.change(screen.getByRole('combobox', { name: /role/i }), {
          target: { value: 'user' },
        });
        fireEvent.click(screen.getByRole('checkbox', { name: /accept terms/i }));
      });

      const submitButton = screen.getByText('Submit');
      await act(async () => {
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith({
          name: 'John Doe',
          email: 'john@example.com',
          age: 25,
          bio: 'Software developer',
          role: 'user',
          acceptTerms: true,
        });
      });
    });

    it('should not submit form with invalid data', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      // Fill in some invalid data
      await act(async () => {
        fireEvent.change(screen.getByRole('textbox', { name: /name/i }), {
          target: { value: 'a' },
        });
        fireEvent.change(screen.getByRole('textbox', { name: /email/i }), {
          target: { value: 'invalid-email' },
        });
        fireEvent.blur(screen.getByRole('textbox', { name: /name/i }));
        fireEvent.blur(screen.getByRole('textbox', { name: /email/i }));
      });

      const submitButton = screen.getByText('Submit');
      await act(async () => {
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByText('Invalid email format')).toBeInTheDocument();
      });

      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('should handle submission errors', async () => {
      const onSubmit = jest.fn().mockRejectedValue(new Error('Submission failed'));
      const onError = jest.fn();

      render(<TestForm onSubmit={onSubmit} onError={onError} />);

      // Fill in valid data
      await act(async () => {
        fireEvent.change(screen.getByRole('textbox', { name: /name/i }), {
          target: { value: 'John Doe' },
        });
        fireEvent.change(screen.getByRole('textbox', { name: /email/i }), {
          target: { value: 'john@example.com' },
        });
        fireEvent.change(screen.getByRole('spinbutton', { name: /age/i }), {
          target: { value: '25' },
        });
        fireEvent.change(screen.getByRole('combobox', { name: /role/i }), {
          target: { value: 'user' },
        });
        fireEvent.click(screen.getByRole('checkbox', { name: /accept terms/i }));
      });

      const submitButton = screen.getByText('Submit');
      await act(async () => {
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(onError).toHaveBeenCalledWith(expect.any(Error));
      });
    });
  });

  describe('Default Values', () => {
    it('should populate form with default values', async () => {
      const onSubmit = jest.fn();
      const defaultValues = {
        name: 'Jane Doe',
        email: 'jane@example.com',
        age: 30,
        bio: 'Designer',
        role: 'admin' as const,
        acceptTerms: true,
      };

      render(<TestForm onSubmit={onSubmit} defaultValues={defaultValues} />);

      // Wait for form to populate
      await waitFor(() => {
        expect(screen.getByDisplayValue('Jane Doe')).toBeInTheDocument();
      });

      expect(screen.getByDisplayValue('jane@example.com')).toBeInTheDocument();
      expect(screen.getByDisplayValue('30')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Designer')).toBeInTheDocument();

      // For select element, check it's selected
      const selectElement = screen.getByRole('combobox', { name: /role/i }) as HTMLSelectElement;
      expect(selectElement.value).toBe('admin');

      expect(screen.getByRole('checkbox', { name: /accept terms/i })).toBeChecked();
    });
  });

  describe('Form State', () => {
    it('should show form state indicators', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      // Make a change to make form dirty
      await act(async () => {
        fireEvent.change(screen.getByRole('textbox', { name: /name/i }), {
          target: { value: 'John' },
        });
      });

      await waitFor(() => {
        expect(screen.getByText('Form has unsaved changes')).toBeInTheDocument();
      });
    });

    it('should disable submit button when form is invalid', () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      const submitButton = screen.getByText('Submit');
      expect(submitButton).toBeDisabled();
    });

    it('should enable submit button when form is valid', async () => {
      const onSubmit = jest.fn();

      render(<TestForm onSubmit={onSubmit} />);

      // Fill in all required fields with valid data
      await act(async () => {
        fireEvent.change(screen.getByRole('textbox', { name: /name/i }), {
          target: { value: 'John Doe' },
        });
        fireEvent.change(screen.getByRole('textbox', { name: /email/i }), {
          target: { value: 'john@example.com' },
        });
        fireEvent.change(screen.getByRole('spinbutton', { name: /age/i }), {
          target: { value: '25' },
        });
        fireEvent.change(screen.getByRole('combobox', { name: /role/i }), {
          target: { value: 'user' },
        });
        fireEvent.click(screen.getByRole('checkbox', { name: /accept terms/i }));
      });

      await waitFor(() => {
        const submitButton = screen.getByText('Submit');
        expect(submitButton).not.toBeDisabled();
      });
    });
  });

  describe('Form Context', () => {
    it('should provide form context to child components', () => {
      const TestWithContext = () => (
        <ValidatedForm schema={testSchema} onSubmit={() => {}}>
          <FormContextTest />
        </ValidatedForm>
      );

      render(<TestWithContext />);

      expect(screen.getByTestId('form-valid')).toHaveTextContent('invalid');
      expect(screen.getByTestId('form-dirty')).toHaveTextContent('clean');
      expect(screen.getByTestId('form-submitting')).toHaveTextContent('idle');
    });

    it('should throw error when useFormContext is used outside provider', () => {
      // Suppress console.error for this test
      const originalError = console.error;
      console.error = jest.fn();

      expect(() => {
        render(<FormContextTest />);
      }).toThrow('useFormContext must be used within a ValidatedForm');

      console.error = originalError;
    });
  });

  describe('Form Actions', () => {
    it('should call onCancel when cancel button is clicked', async () => {
      const onSubmit = jest.fn();
      const onCancel = jest.fn();

      const TestFormWithCancel = () => (
        <ValidatedForm schema={testSchema} onSubmit={onSubmit}>
          <ValidatedFormActions onCancel={onCancel} />
        </ValidatedForm>
      );

      render(<TestFormWithCancel />);

      const cancelButton = screen.getByText('Cancel');
      await act(async () => {
        fireEvent.click(cancelButton);
      });

      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('should hide cancel button when showCancel is false', () => {
      const onSubmit = jest.fn();

      const TestFormWithoutCancel = () => (
        <ValidatedForm schema={testSchema} onSubmit={onSubmit}>
          <ValidatedFormActions showCancel={false} />
        </ValidatedForm>
      );

      render(<TestFormWithoutCancel />);

      expect(screen.queryByText('Cancel')).not.toBeInTheDocument();
      expect(screen.getByText('Submit')).toBeInTheDocument();
    });
  });
});
