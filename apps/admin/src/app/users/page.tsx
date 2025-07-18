import { AdminLayout } from '@/components/layout/AdminLayout';
import { UsersTable } from '@/components/users/UsersTable';
import { UserStats } from '@/components/users/UserStats';
import { Button } from '@imagine-creator/ui';
import { Plus } from 'lucide-react';

export default function UsersPage() {
  return (
    <AdminLayout>
      <div className="admin-content">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Users</h1>
            <p className="text-muted-foreground mt-2">
              Manage user accounts and permissions
            </p>
          </div>
          <Button className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add User</span>
          </Button>
        </div>

        <UserStats />
        <UsersTable />
      </div>
    </AdminLayout>
  );
}