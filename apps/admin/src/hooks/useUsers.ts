import { useState, useEffect, useCallback } from 'react';
import { userApi } from '@/lib/api';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'premium' | 'user';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  generationCount?: number;
}

export interface UserFilters {
  page: number;
  limit: number;
  search: string;
  role: string;
  status: string;
}

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  admin: number;
  premium: number;
  user: number;
  newThisMonth: number;
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<UserFilters>({
    page: 1,
    limit: 10,
    search: '',
    role: '',
    status: '',
  });

  // Fetch users with current filters
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userApi.getUsers(filters);
      setUsers(data.users || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch user statistics
  const fetchStats = useCallback(async () => {
    try {
      const data = await userApi.getUserStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch user stats:', err);
    }
  }, []);

  // Update user
  const updateUser = useCallback(
    async (id: string, updates: Partial<User>) => {
      try {
        setError(null);
        await userApi.updateUser(id, updates);
        // Refresh users list
        await fetchUsers();
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update user';
        setError(message);
        return { success: false, error: message };
      }
    },
    [fetchUsers]
  );

  // Delete user
  const deleteUser = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await userApi.deleteUser(id);
        // Refresh users list
        await fetchUsers();
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete user';
        setError(message);
        return { success: false, error: message };
      }
    },
    [fetchUsers]
  );

  // Update filters
  const updateFilters = useCallback((newFilters: Partial<UserFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Search users
  const searchUsers = useCallback(
    (searchTerm: string) => {
      updateFilters({ search: searchTerm, page: 1 });
    },
    [updateFilters]
  );

  // Filter by role
  const filterByRole = useCallback(
    (role: string) => {
      updateFilters({ role, page: 1 });
    },
    [updateFilters]
  );

  // Filter by status
  const filterByStatus = useCallback(
    (status: string) => {
      updateFilters({ status, page: 1 });
    },
    [updateFilters]
  );

  // Change page
  const changePage = useCallback(
    (page: number) => {
      updateFilters({ page });
    },
    [updateFilters]
  );

  // Refresh data
  const refresh = useCallback(async () => {
    await Promise.all([fetchUsers(), fetchStats()]);
  }, [fetchUsers, fetchStats]);

  // Initial load
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    // Data
    users,
    stats,
    filters,

    // State
    loading,
    error,

    // Actions
    updateUser,
    deleteUser,
    searchUsers,
    filterByRole,
    filterByStatus,
    changePage,
    updateFilters,
    refresh,
  };
}
