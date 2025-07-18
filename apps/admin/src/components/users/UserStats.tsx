import { Card, CardContent, CardHeader, CardTitle } from '@imagine-creator/ui';
import { Users, UserCheck, UserX, Crown } from 'lucide-react';

const userStats = [
  {
    title: 'Total Users',
    value: '12,345',
    icon: Users,
    color: 'text-blue-600',
  },
  {
    title: 'Active Users',
    value: '9,876',
    icon: UserCheck,
    color: 'text-green-600',
  },
  {
    title: 'Inactive Users',
    value: '2,469',
    icon: UserX,
    color: 'text-red-600',
  },
  {
    title: 'Premium Users',
    value: '1,234',
    icon: Crown,
    color: 'text-yellow-600',
  },
];

export function UserStats() {
  return (
    <div className="stats-grid mb-6">
      {userStats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}