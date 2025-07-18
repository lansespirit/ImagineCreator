import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Clock, 
  BarChart3, 
  Users,
  Zap,
  Target
} from 'lucide-react';

interface MetricsSummary {
  userId: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
  usage: Array<{
    category: string;
    count: number;
    total: number;
  }>;
  activity: {
    activeDays: number;
    totalActivities: number;
    averageSessionDuration: number;
  };
}

interface MetricsSummaryCardsProps {
  summary: MetricsSummary | null;
  className?: string;
}

export const MetricsSummaryCards: React.FC<MetricsSummaryCardsProps> = ({ 
  summary, 
  className 
}) => {
  if (!summary) {
    return null;
  }

  // Calculate total usage across all categories
  const totalUsage = summary.usage.reduce((sum, item) => sum + item.count, 0);
  const totalValue = summary.usage.reduce((sum, item) => sum + item.total, 0);

  // Calculate period length in days
  const periodDays = Math.ceil(
    (new Date(summary.period.endDate).getTime() - new Date(summary.period.startDate).getTime()) / 
    (1000 * 60 * 60 * 24)
  );

  // Calculate average usage per day
  const avgUsagePerDay = periodDays > 0 ? (totalUsage / periodDays) : 0;

  // Format session duration
  const formatDuration = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${Math.round(seconds / 3600)}h`;
  };

  // Format large numbers
  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const summaryCards = [
    {
      title: 'Total Usage',
      value: formatNumber(totalUsage),
      subtitle: `${totalUsage} actions`,
      icon: BarChart3,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Active Days',
      value: summary.activity.activeDays,
      subtitle: `out of ${periodDays} days`,
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Total Activities',
      value: formatNumber(summary.activity.totalActivities),
      subtitle: `${summary.activity.totalActivities} sessions`,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Avg Session',
      value: formatDuration(summary.activity.averageSessionDuration),
      subtitle: 'duration',
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Daily Average',
      value: avgUsagePerDay.toFixed(1),
      subtitle: 'actions/day',
      icon: TrendingUp,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      title: 'Total Value',
      value: formatNumber(totalValue),
      subtitle: 'cumulative',
      icon: Target,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
    },
  ];

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 ${className}`}>
      {summaryCards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {card.value}
                  </p>
                  <p className="text-xs text-gray-500">
                    {card.subtitle}
                  </p>
                </div>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`h-5 w-5 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Usage Breakdown */}
      {summary.usage.length > 0 && (
        <Card className="md:col-span-2 lg:col-span-3 xl:col-span-6">
          <CardHeader>
            <CardTitle className="text-lg">Usage Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {summary.usage.map((item, index) => (
                <div 
                  key={index}
                  className="p-4 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                    <Zap className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xl font-bold text-gray-900">
                      {formatNumber(item.count)}
                    </p>
                    <p className="text-xs text-gray-500">
                      Total: {formatNumber(item.total)}
                    </p>
                  </div>
                  
                  {/* Progress bar showing relative usage */}
                  {totalUsage > 0 && (
                    <div className="mt-3">
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-blue-600 h-1.5 rounded-full" 
                          style={{ 
                            width: `${(item.count / totalUsage) * 100}%` 
                          }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {((item.count / totalUsage) * 100).toFixed(1)}% of total
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};