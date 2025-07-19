import { Card, CardContent, CardHeader, CardTitle } from '@imagine-creator/ui';
import { Users, FileText, Image, TrendingUp } from 'lucide-react';

const stats = [
  {
    title: 'Total Users',
    value: '12,345',
    change: '+12%',
    changeType: 'positive' as const,
    icon: Users,
  },
  {
    title: 'Templates',
    value: '1,234',
    change: '+8%',
    changeType: 'positive' as const,
    icon: FileText,
  },
  {
    title: 'Generations',
    value: '45,678',
    change: '+23%',
    changeType: 'positive' as const,
    icon: Image,
  },
  {
    title: 'Revenue',
    value: '$12,345',
    change: '+15%',
    changeType: 'positive' as const,
    icon: TrendingUp,
  },
];

export function StatsOverview() {
  return (
    <div className="stats-grid">
      {stats.map(stat => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              <span
                className={`${stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}
              >
                {stat.change}
              </span>{' '}
              from last month
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
