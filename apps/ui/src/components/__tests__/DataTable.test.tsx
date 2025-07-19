import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DataTable, DataTableColumn, DataTableAction, DataTableFilter } from '../DataTable';
import { Edit, Trash2, User } from 'lucide-react';

// Mock data for testing
interface TestUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive';
  createdAt: string;
}

const mockUsers: TestUser[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'admin',
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'user',
    status: 'inactive',
    createdAt: '2024-01-16T10:00:00Z',
  },
  {
    id: '3',
    name: 'Bob Johnson',
    email: 'bob@example.com',
    role: 'user',
    status: 'active',
    createdAt: '2024-01-17T10:00:00Z',
  },
];

const mockColumns: DataTableColumn<TestUser>[] = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
  },
  {
    key: 'email',
    label: 'Email',
    sortable: true,
  },
  {
    key: 'role',
    label: 'Role',
    render: value => (
      <span className={`badge ${value === 'admin' ? 'badge-admin' : 'badge-user'}`}>{value}</span>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    render: value => (
      <span className={`status ${value === 'active' ? 'status-active' : 'status-inactive'}`}>
        {value}
      </span>
    ),
  },
];

const mockActions: DataTableAction<TestUser>[] = [
  {
    key: 'edit',
    label: 'Edit',
    icon: Edit,
    onClick: jest.fn(),
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: Trash2,
    onClick: jest.fn(),
    variant: 'destructive',
  },
];

// Mock createPortal for DropdownMenu
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  createPortal: (children: React.ReactNode) => children,
}));

describe('DataTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render table with data', () => {
      render(<DataTable data={mockUsers} columns={mockColumns} title="Users" />);

      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('jane@example.com')).toBeInTheDocument();
      expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    });

    it('should render column headers', () => {
      render(<DataTable data={mockUsers} columns={mockColumns} />);

      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Role')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
    });

    it('should render custom cell content using render function', () => {
      render(<DataTable data={mockUsers} columns={mockColumns} />);

      expect(screen.getByText('admin')).toHaveClass('badge-admin');
      expect(screen.getAllByText('active')[0]).toHaveClass('status-active');
      expect(screen.getByText('inactive')).toHaveClass('status-inactive');
    });

    it('should render actions column when actions are provided', () => {
      render(<DataTable data={mockUsers} columns={mockColumns} actions={mockActions} />);

      expect(screen.getByText('Actions')).toBeInTheDocument();
      expect(screen.getAllByRole('button')).toHaveLength(3); // One for each row
    });
  });

  describe('Loading and Error States', () => {
    it('should show loading state', () => {
      render(
        <DataTable
          data={[]}
          columns={mockColumns}
          loading={true}
          loadingMessage="Loading users..."
        />
      );

      expect(screen.getByText('Loading users...')).toBeInTheDocument();
    });

    it('should show error state', () => {
      const onRetry = jest.fn();

      render(
        <DataTable data={[]} columns={mockColumns} error="Failed to load users" onRetry={onRetry} />
      );

      expect(screen.getByText('Error: Failed to load users')).toBeInTheDocument();

      const retryButton = screen.getByText('Retry');
      fireEvent.click(retryButton);

      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('should show empty state', () => {
      render(<DataTable data={[]} columns={mockColumns} emptyMessage="No users found" />);

      expect(screen.getByText('No users found')).toBeInTheDocument();
    });
  });

  describe('Sorting', () => {
    it('should render sort icons for sortable columns', () => {
      const onSort = jest.fn();

      render(<DataTable data={mockUsers} columns={mockColumns} onSort={onSort} />);

      const nameHeader = screen.getByText('Name').closest('th');
      expect(nameHeader).toHaveClass('cursor-pointer');
    });

    it('should call onSort when sortable column header is clicked', () => {
      const onSort = jest.fn();

      render(<DataTable data={mockUsers} columns={mockColumns} onSort={onSort} />);

      const nameHeader = screen.getByText('Name').closest('th');
      fireEvent.click(nameHeader!);

      expect(onSort).toHaveBeenCalledWith('name', 'asc');
    });

    it('should toggle sort direction on consecutive clicks', () => {
      const onSort = jest.fn();

      render(
        <DataTable
          data={mockUsers}
          columns={mockColumns}
          onSort={onSort}
          sort={{ key: 'name', direction: 'asc' }}
        />
      );

      const nameHeader = screen.getByText('Name').closest('th');
      fireEvent.click(nameHeader!);

      expect(onSort).toHaveBeenCalledWith('name', 'desc');
    });
  });

  describe('Actions', () => {
    it('should render action dropdown menu', () => {
      render(<DataTable data={mockUsers} columns={mockColumns} actions={mockActions} />);

      const actionButtons = screen.getAllByRole('button');
      expect(actionButtons).toHaveLength(3);
    });

    it('should call action onClick when menu item is clicked', () => {
      const editAction = mockActions[0];

      render(<DataTable data={mockUsers} columns={mockColumns} actions={mockActions} />);

      const firstActionButton = screen.getAllByRole('button')[0];
      fireEvent.click(firstActionButton);

      const editMenuItem = screen.getByText('Edit');
      fireEvent.click(editMenuItem);

      expect(editAction.onClick).toHaveBeenCalledWith(mockUsers[0]);
    });

    it('should apply correct variant styling to actions', () => {
      render(<DataTable data={mockUsers} columns={mockColumns} actions={mockActions} />);

      const firstActionButton = screen.getAllByRole('button')[0];
      fireEvent.click(firstActionButton);

      const deleteMenuItem = screen.getByText('Delete');
      expect(deleteMenuItem).toHaveClass('text-red-600');
    });
  });

  describe('Filters', () => {
    it('should render text filter', () => {
      const onFilterChange = jest.fn();
      const filters: DataTableFilter[] = [
        {
          key: 'search',
          label: 'Search',
          type: 'text',
          placeholder: 'Search users...',
          value: '',
          onChange: onFilterChange,
        },
      ];

      render(<DataTable data={mockUsers} columns={mockColumns} filters={filters} />);

      const searchInput = screen.getByPlaceholderText('Search users...');
      expect(searchInput).toBeInTheDocument();

      fireEvent.change(searchInput, { target: { value: 'john' } });
      expect(onFilterChange).toHaveBeenCalledWith('john');
    });

    it('should render select filter', () => {
      const onFilterChange = jest.fn();
      const filters: DataTableFilter[] = [
        {
          key: 'role',
          label: 'Role',
          type: 'select',
          options: [
            { value: '', label: 'All Roles' },
            { value: 'admin', label: 'Admin' },
            { value: 'user', label: 'User' },
          ],
          value: '',
          onChange: onFilterChange,
        },
      ];

      render(<DataTable data={mockUsers} columns={mockColumns} filters={filters} />);

      // Check that a select element is rendered
      const selectElement = screen.getByRole('combobox');
      expect(selectElement).toBeInTheDocument();
    });
  });

  describe('Table Actions', () => {
    it('should render refresh button when onRefresh is provided', () => {
      const onRefresh = jest.fn();

      render(<DataTable data={mockUsers} columns={mockColumns} onRefresh={onRefresh} />);

      const refreshButton = screen.getByText('Refresh');
      fireEvent.click(refreshButton);

      expect(onRefresh).toHaveBeenCalledTimes(1);
    });

    it('should render add button when onAdd is provided', () => {
      const onAdd = jest.fn();

      render(
        <DataTable data={mockUsers} columns={mockColumns} onAdd={onAdd} addButtonLabel="Add User" />
      );

      const addButton = screen.getByText('Add User');
      fireEvent.click(addButton);

      expect(onAdd).toHaveBeenCalledTimes(1);
    });
  });

  describe('Pagination', () => {
    it('should render pagination controls', () => {
      const onPageChange = jest.fn();
      const onLimitChange = jest.fn();

      render(
        <DataTable
          data={mockUsers}
          columns={mockColumns}
          pagination={{
            page: 1,
            limit: 10,
            total: 25,
            onPageChange,
            onLimitChange,
          }}
        />
      );

      expect(screen.getByText('Previous')).toBeInTheDocument();
      expect(screen.getByText('Next')).toBeInTheDocument();
      expect(screen.getByText('Show')).toBeInTheDocument();
      expect(screen.getByText('entries')).toBeInTheDocument();
    });

    it('should call onPageChange when page buttons are clicked', () => {
      const onPageChange = jest.fn();
      const onLimitChange = jest.fn();

      render(
        <DataTable
          data={mockUsers}
          columns={mockColumns}
          pagination={{
            page: 1,
            limit: 10,
            total: 25,
            onPageChange,
            onLimitChange,
          }}
        />
      );

      const nextButton = screen.getByText('Next');
      fireEvent.click(nextButton);

      expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it('should display correct pagination info', () => {
      const onPageChange = jest.fn();
      const onLimitChange = jest.fn();

      render(
        <DataTable
          data={mockUsers}
          columns={mockColumns}
          pagination={{
            page: 1,
            limit: 10,
            total: 25,
            onPageChange,
            onLimitChange,
          }}
        />
      );

      expect(screen.getByText('Showing 1 to 10 of 25 entries')).toBeInTheDocument();
    });
  });

  describe('Custom Styling', () => {
    it('should apply custom className to table', () => {
      const { container } = render(
        <DataTable data={mockUsers} columns={mockColumns} className="custom-table-class" />
      );

      expect(container.firstChild).toHaveClass('custom-table-class');
    });

    it('should apply custom className to columns', () => {
      const customColumns: DataTableColumn<TestUser>[] = [
        {
          key: 'name',
          label: 'Name',
          className: 'custom-column-class',
        },
      ];

      render(<DataTable data={mockUsers} columns={customColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      expect(nameHeader).toHaveClass('custom-column-class');
    });
  });

  describe('Size Variants', () => {
    it('should apply size variants', () => {
      const { container } = render(<DataTable data={mockUsers} columns={mockColumns} size="lg" />);

      expect(container.firstChild).toHaveClass('text-lg');
    });
  });

  describe('Empty Data Handling', () => {
    it('should handle empty data gracefully', () => {
      render(<DataTable data={[]} columns={mockColumns} />);

      expect(screen.getByText('No data found')).toBeInTheDocument();
    });
  });

  describe('Column Width and Styling', () => {
    it('should apply column width when specified', () => {
      const columnsWithWidth: DataTableColumn<TestUser>[] = [
        {
          key: 'name',
          label: 'Name',
          width: '200px',
        },
      ];

      render(<DataTable data={mockUsers} columns={columnsWithWidth} />);

      const nameHeader = screen.getByText('Name').closest('th');
      expect(nameHeader).toHaveStyle('width: 200px');
    });
  });

  describe('Index Column', () => {
    it('should render index column correctly', () => {
      const indexColumn: DataTableColumn<TestUser> = {
        key: 'index',
        label: '#',
        render: (value, row, index) => index + 1,
      };

      render(<DataTable data={mockUsers} columns={[indexColumn, ...mockColumns]} />);

      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });
  });
});
