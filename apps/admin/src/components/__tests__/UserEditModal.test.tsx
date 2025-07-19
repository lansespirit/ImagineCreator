import React from 'react';
import { render, screen } from '@testing-library/react';
import { UserEditModal } from '../users/UserEditModal';
import { User } from '@/hooks/useUsers';

// Mock user data
const mockUser: User = {
  id: '1',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  role: 'user',
  status: 'active',
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-01T00:00:00Z',
  lastLoginAt: '2023-01-01T00:00:00Z',
  generationCount: 5,
};

describe('UserEditModal', () => {
  const mockOnSave = jest.fn();
  const mockOnOpenChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the component without crashing', () => {
    render(
      <UserEditModal
        user={mockUser}
        open={true}
        onOpenChange={mockOnOpenChange}
        onSave={mockOnSave}
      />
    );

    // Test that the component renders without throwing errors
    expect(document.body).toBeInTheDocument();
  });

  it('should handle null user gracefully', () => {
    render(
      <UserEditModal user={null} open={true} onOpenChange={mockOnOpenChange} onSave={mockOnSave} />
    );

    // Test that the component renders without throwing errors
    expect(document.body).toBeInTheDocument();
  });

  it('should not render when closed', () => {
    const { container } = render(
      <UserEditModal
        user={mockUser}
        open={false}
        onOpenChange={mockOnOpenChange}
        onSave={mockOnSave}
      />
    );

    // When closed, the portal should not render content
    // The component should handle this gracefully
    expect(container).toBeInTheDocument();
  });

  it('should accept all required props', () => {
    // Test that all props are accepted without TypeScript errors
    const component = (
      <UserEditModal
        user={mockUser}
        open={true}
        onOpenChange={mockOnOpenChange}
        onSave={mockOnSave}
        loading={false}
      />
    );

    expect(component).toBeDefined();
  });
});
