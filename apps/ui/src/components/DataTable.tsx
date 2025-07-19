import React, { useState, useMemo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Search,
  Filter,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Select } from './Select';
import { Loading } from './Loading';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './DropdownMenu';

// Column definition for the data table
export interface DataTableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  width?: string;
  render?: (value: any, row: T, index: number) => React.ReactNode;
  className?: string;
}

// Action definition for table rows
export interface DataTableAction<T> {
  key: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: (row: T) => void;
  className?: string;
  variant?: 'default' | 'destructive' | 'warning';
}

// Filter definition for the table
export interface DataTableFilter {
  key: string;
  label: string;
  type: 'text' | 'select';
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  value?: string;
  onChange: (value: string) => void;
}

// Sort configuration
export interface DataTableSort {
  key: string;
  direction: 'asc' | 'desc';
}

// Main DataTable props
export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  actions?: DataTableAction<T>[];
  filters?: DataTableFilter[];
  loading?: boolean;
  error?: string | null;
  title?: string;
  className?: string;

  // Pagination
  pagination?: {
    page: number;
    limit: number;
    total: number;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
  };

  // Sorting
  sort?: DataTableSort;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;

  // Table actions
  onRefresh?: () => void;
  onAdd?: () => void;
  addButtonLabel?: string;

  // Empty state
  emptyMessage?: string;

  // Loading message
  loadingMessage?: string;

  // Error handling
  onRetry?: () => void;
}

const dataTableVariants = cva('w-full', {
  variants: {
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export interface DataTableVariantProps extends VariantProps<typeof dataTableVariants> {}

function DataTable<T extends Record<string, any>>({
  data,
  columns,
  actions = [],
  filters = [],
  loading = false,
  error = null,
  title,
  className,
  pagination,
  sort,
  onSort,
  onRefresh,
  onAdd,
  addButtonLabel = 'Add',
  emptyMessage = 'No data found',
  loadingMessage = 'Loading...',
  onRetry,
  size = 'md',
}: DataTableProps<T> & DataTableVariantProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  // Handle sorting
  const handleSort = (key: string) => {
    if (!onSort) return;

    const direction = sort?.key === key && sort?.direction === 'asc' ? 'desc' : 'asc';
    onSort(key, direction);
  };

  // Render cell content
  const renderCell = (column: DataTableColumn<T>, row: T, index: number) => {
    const value = column.key === 'index' ? index + 1 : row[column.key as keyof T];

    if (column.render) {
      return column.render(value, row, index);
    }

    return value;
  };

  // Render sort icon
  const renderSortIcon = (columnKey: string) => {
    if (!onSort) return null;

    const isCurrentSort = sort?.key === columnKey;
    const direction = sort?.direction;

    if (isCurrentSort) {
      return direction === 'asc' ? (
        <ChevronUp className="h-4 w-4" />
      ) : (
        <ChevronDown className="h-4 w-4" />
      );
    }

    return (
      <div className="flex flex-col">
        <ChevronUp className="h-3 w-3 opacity-50" />
        <ChevronDown className="h-3 w-3 opacity-50 -mt-1" />
      </div>
    );
  };

  // Render actions dropdown
  const renderActions = (row: T) => {
    if (actions.length === 0) return null;

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {actions.map(action => (
            <DropdownMenuItem
              key={action.key}
              onClick={() => action.onClick(row)}
              className={cn(
                action.variant === 'destructive' && 'text-red-600',
                action.variant === 'warning' && 'text-yellow-600',
                action.className
              )}
            >
              {action.icon && <action.icon className="h-4 w-4 mr-2" />}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  // Error state
  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p>Error: {error}</p>
            {onRetry && (
              <Button onClick={onRetry} className="mt-2">
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(dataTableVariants({ size }), className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          {title && <CardTitle>{title}</CardTitle>}
          <div className="flex items-center space-x-2">
            {onRefresh && (
              <Button onClick={onRefresh} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            )}
            {onAdd && (
              <Button onClick={onAdd} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                {addButtonLabel}
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        {filters.length > 0 && (
          <div className="flex items-center space-x-4 flex-wrap gap-2">
            {filters.map(filter => (
              <div key={filter.key} className="flex-1 min-w-[200px]">
                {filter.type === 'text' ? (
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 transform -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder={filter.placeholder || `Search ${filter.label.toLowerCase()}...`}
                      value={filter.value || ''}
                      onChange={e => filter.onChange(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                ) : (
                  <Select
                    value={filter.value || ''}
                    onChange={e => filter.onChange(e.target.value)}
                    placeholder={filter.placeholder || `All ${filter.label}`}
                    options={filter.options || []}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loading size="lg" />
            <span className="ml-2">{loadingMessage}</span>
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">{emptyMessage}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  {columns.map(column => (
                    <th
                      key={column.key as string}
                      className={cn(
                        'text-left p-4',
                        column.sortable && 'cursor-pointer hover:bg-muted/50',
                        column.className
                      )}
                      style={column.width ? { width: column.width } : undefined}
                      onClick={() => column.sortable && handleSort(column.key as string)}
                    >
                      <div className="flex items-center space-x-2">
                        <span>{column.label}</span>
                        {column.sortable && renderSortIcon(column.key as string)}
                      </div>
                    </th>
                  ))}
                  {actions.length > 0 && <th className="text-left p-4 w-[100px]">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {data.map((row, index) => (
                  <tr key={index} className="border-b hover:bg-muted/50">
                    {columns.map(column => (
                      <td key={column.key as string} className={cn('p-4', column.className)}>
                        {renderCell(column, row, index)}
                      </td>
                    ))}
                    {actions.length > 0 && <td className="p-4">{renderActions(row)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && (
          <div className="flex items-center justify-between mt-6">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Show</span>
              <Select
                value={pagination.limit.toString()}
                onChange={e => pagination.onLimitChange(parseInt(e.target.value))}
                options={[
                  { value: '10', label: '10' },
                  { value: '20', label: '20' },
                  { value: '50', label: '50' },
                  { value: '100', label: '100' },
                ]}
              />
              <span className="text-sm text-muted-foreground">entries</span>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => pagination.onPageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                Previous
              </Button>

              <div className="flex items-center space-x-1">
                {Array.from(
                  { length: Math.ceil(pagination.total / pagination.limit) },
                  (_, i) => i + 1
                )
                  .filter(page => {
                    const current = pagination.page;
                    return (
                      page === 1 ||
                      page === Math.ceil(pagination.total / pagination.limit) ||
                      (page >= current - 1 && page <= current + 1)
                    );
                  })
                  .map((page, index, arr) => {
                    const showEllipsis = index > 0 && page - arr[index - 1] > 1;
                    return (
                      <React.Fragment key={page}>
                        {showEllipsis && <span className="px-2 text-muted-foreground">...</span>}
                        <Button
                          variant={page === pagination.page ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => pagination.onPageChange(page)}
                        >
                          {page}
                        </Button>
                      </React.Fragment>
                    );
                  })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => pagination.onPageChange(pagination.page + 1)}
                disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit)}
              >
                Next
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}{' '}
              entries
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { DataTable };
export type { DataTableColumn, DataTableAction, DataTableFilter, DataTableSort };
