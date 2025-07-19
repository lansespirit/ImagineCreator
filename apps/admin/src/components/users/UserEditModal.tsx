'use client';

import { z } from 'zod';
import {
  Dialog,
  ValidatedForm,
  ValidatedFormField,
  ValidatedFormActions,
  ValidatedInput,
  ValidatedSelect,
} from '@imagine-creator/ui';
import { User } from '@/hooks/useUsers';

// Zod schema for user validation
const userEditSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name must be less than 50 characters'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name must be less than 50 characters'),
  email: z.string().email('Invalid email format').min(1, 'Email is required'),
  role: z.enum(['admin', 'premium', 'user']),
  status: z.enum(['active', 'inactive', 'suspended']),
});

type UserEditFormData = z.infer<typeof userEditSchema>;

interface UserEditModalProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (userId: string, updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  loading?: boolean;
}

export function UserEditModal({
  user,
  open,
  onOpenChange,
  onSave,
  loading = false,
}: UserEditModalProps) {
  const handleSubmit = async (data: UserEditFormData) => {
    if (!user) return;

    const result = await onSave(user.id, data);
    if (result.success) {
      onOpenChange(false);
    }
  };

  const handleError = (error: any) => {
    console.error('Form validation error:', error);
  };

  const defaultValues: Partial<UserEditFormData> = user
    ? {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
      }
    : {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content className="sm:max-w-[425px]">
          <Dialog.Header>
            <Dialog.Title>Edit User</Dialog.Title>
            <Dialog.Description>
              Update user information and permissions. Changes will be saved immediately.
            </Dialog.Description>
          </Dialog.Header>

          <ValidatedForm
            schema={userEditSchema}
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            onError={handleError}
            mode="onChange"
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <ValidatedFormField name="firstName" label="First Name" required>
                  {({
                    value,
                    onChange,
                    onBlur,
                    error,
                    name,
                  }: {
                    value: string;
                    onChange: (value: string) => void;
                    onBlur: () => void;
                    error?: string;
                    name: string;
                  }) => (
                    <ValidatedInput
                      id={name}
                      name={name}
                      value={value || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        onChange(e.target.value)
                      }
                      onBlur={onBlur}
                      error={error}
                      placeholder="Enter first name"
                      disabled={loading}
                    />
                  )}
                </ValidatedFormField>

                <ValidatedFormField name="lastName" label="Last Name" required>
                  {({
                    value,
                    onChange,
                    onBlur,
                    error,
                    name,
                  }: {
                    value: string;
                    onChange: (value: string) => void;
                    onBlur: () => void;
                    error?: string;
                    name: string;
                  }) => (
                    <ValidatedInput
                      id={name}
                      name={name}
                      value={value || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        onChange(e.target.value)
                      }
                      onBlur={onBlur}
                      error={error}
                      placeholder="Enter last name"
                      disabled={loading}
                    />
                  )}
                </ValidatedFormField>
              </div>

              <ValidatedFormField name="email" label="Email" required>
                {({
                  value,
                  onChange,
                  onBlur,
                  error,
                  name,
                }: {
                  value: string;
                  onChange: (value: string) => void;
                  onBlur: () => void;
                  error?: string;
                  name: string;
                }) => (
                  <ValidatedInput
                    id={name}
                    name={name}
                    type="email"
                    value={value || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
                    onBlur={onBlur}
                    error={error}
                    placeholder="Enter email address"
                    disabled={loading}
                  />
                )}
              </ValidatedFormField>

              <div className="grid grid-cols-2 gap-4">
                <ValidatedFormField name="role" label="Role" required>
                  {({
                    value,
                    onChange,
                    onBlur,
                    error,
                    name,
                  }: {
                    value: string;
                    onChange: (value: string) => void;
                    onBlur: () => void;
                    error?: string;
                    name: string;
                  }) => (
                    <ValidatedSelect
                      id={name}
                      name={name}
                      value={value || ''}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        onChange(e.target.value)
                      }
                      onBlur={onBlur}
                      error={error}
                      placeholder="Select role"
                      disabled={loading}
                      options={[
                        { value: 'user', label: 'User' },
                        { value: 'premium', label: 'Premium' },
                        { value: 'admin', label: 'Admin' },
                      ]}
                    />
                  )}
                </ValidatedFormField>

                <ValidatedFormField name="status" label="Status" required>
                  {({
                    value,
                    onChange,
                    onBlur,
                    error,
                    name,
                  }: {
                    value: string;
                    onChange: (value: string) => void;
                    onBlur: () => void;
                    error?: string;
                    name: string;
                  }) => (
                    <ValidatedSelect
                      id={name}
                      name={name}
                      value={value || ''}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        onChange(e.target.value)
                      }
                      onBlur={onBlur}
                      error={error}
                      placeholder="Select status"
                      disabled={loading}
                      options={[
                        { value: 'active', label: 'Active' },
                        { value: 'inactive', label: 'Inactive' },
                        { value: 'suspended', label: 'Suspended' },
                      ]}
                    />
                  )}
                </ValidatedFormField>
              </div>
            </div>

            <ValidatedFormActions
              submitText={loading ? 'Saving...' : 'Save Changes'}
              cancelText="Cancel"
              onCancel={() => onOpenChange(false)}
              submitDisabled={loading}
              cancelDisabled={loading}
            />
          </ValidatedForm>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}
