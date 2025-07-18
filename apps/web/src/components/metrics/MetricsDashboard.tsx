import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-picker';
import { Badge } from '@/components/ui/badge';
import { Loader2, Download, TrendingUp, TrendingDown, Activity, BarChart3 } from 'lucide-react';
import { MetricsData, MetricType, AggregationPeriod } from '@imagine-creator/shared';
import { useMetrics } from '@/hooks/useMetrics';
import { MetricsChart } from './MetricsChart';
import { MetricsTable } from './MetricsTable';
import { MetricsExport } from './MetricsExport';
import { MetricsSummaryCards } from './MetricsSummaryCards';

interface MetricsDashboardProps {
  userId?: string;
  className?: string;
}

export const MetricsDashboard: React.FC<MetricsDashboardProps> = ({ 
  userId, 
  className 
}) => {
  const [dateRange, setDateRange] = useState<{
    from: Date;
    to: Date;
  }>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    to: new Date(),
  });

  const [selectedTypes, setSelectedTypes] = useState<MetricType[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [aggregationPeriod, setAggregationPeriod] = useState<AggregationPeriod>(AggregationPeriod.DAY);
  const [activeView, setActiveView] = useState<'overview' | 'charts' | 'table'>('overview');

  const {
    metrics,
    aggregatedMetrics,
    summary,
    isLoading,
    error,
    exportMetrics,
    refetch,
  } = useMetrics({
    startDate: dateRange.from,
    endDate: dateRange.to,
    types: selectedTypes,
    categories: selectedCategories,
    aggregationPeriod,
  });

  // Available metric types and categories for filtering
  const availableTypes = useMemo(() => {
    const types = new Set<MetricType>();
    metrics?.forEach(metric => types.add(metric.type));
    return Array.from(types);
  }, [metrics]);

  const availableCategories = useMemo(() => {
    const categories = new Set<string>();
    metrics?.forEach(metric => categories.add(metric.category));
    return Array.from(categories);
  }, [metrics]);

  // Handle date range change
  const handleDateRangeChange = (range: { from: Date; to: Date }) => {
    setDateRange(range);
  };

  // Handle export
  const handleExport = async (format: 'json' | 'csv' | 'xlsx') => {
    try {
      await exportMetrics(format, {
        startDate: dateRange.from,
        endDate: dateRange.to,
        types: selectedTypes,
        categories: selectedCategories,
      });
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  // Handle filter changes
  const handleTypeFilter = (type: MetricType) => {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleCategoryFilter = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p>Failed to load metrics: {error.message}</p>
            <Button onClick={refetch} className="mt-2">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Usage Metrics Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Date Range Picker */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Date Range:</label>
              <DatePickerWithRange
                value={dateRange}
                onChange={handleDateRangeChange}
              />
            </div>

            {/* Aggregation Period */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Period:</label>
              <Select 
                value={aggregationPeriod} 
                onValueChange={(value) => setAggregationPeriod(value as AggregationPeriod)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AggregationPeriod.HOUR}>Hourly</SelectItem>
                  <SelectItem value={AggregationPeriod.DAY}>Daily</SelectItem>
                  <SelectItem value={AggregationPeriod.WEEK}>Weekly</SelectItem>
                  <SelectItem value={AggregationPeriod.MONTH}>Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Export */}
            <MetricsExport onExport={handleExport} />
          </div>

          {/* Filters */}
          <div className="mt-4 space-y-3">
            {/* Type Filters */}
            {availableTypes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">Types:</span>
                {availableTypes.map(type => (
                  <Badge
                    key={type}
                    variant={selectedTypes.includes(type) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleTypeFilter(type)}
                  >
                    {type}
                  </Badge>
                ))}
              </div>
            )}

            {/* Category Filters */}
            {availableCategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">Categories:</span>
                {availableCategories.map(category => (
                  <Badge
                    key={category}
                    variant={selectedCategories.includes(category) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleCategoryFilter(category)}
                  >
                    {category}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* View Toggle */}
          <div className="mt-4 flex gap-2">
            <Button
              variant={activeView === 'overview' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveView('overview')}
            >
              Overview
            </Button>
            <Button
              variant={activeView === 'charts' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveView('charts')}
            >
              Charts
            </Button>
            <Button
              variant={activeView === 'table' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveView('table')}
            >
              Table
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Loading metrics...
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      {!isLoading && (
        <>
          {/* Overview */}
          {activeView === 'overview' && (
            <>
              <MetricsSummaryCards summary={summary} />
              {aggregatedMetrics && (
                <MetricsChart 
                  data={aggregatedMetrics} 
                  period={aggregationPeriod}
                />
              )}
            </>
          )}

          {/* Charts View */}
          {activeView === 'charts' && aggregatedMetrics && (
            <MetricsChart 
              data={aggregatedMetrics} 
              period={aggregationPeriod}
              detailed={true}
            />
          )}

          {/* Table View */}
          {activeView === 'table' && metrics && (
            <MetricsTable 
              data={metrics}
              onRefresh={refetch}
            />
          )}
        </>
      )}

      {/* Empty State */}
      {!isLoading && (!metrics || metrics.length === 0) && (
        <Card>
          <CardContent className="p-12 text-center">
            <Activity className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No metrics found
            </h3>
            <p className="text-gray-600 mb-4">
              No usage data available for the selected time period and filters.
            </p>
            <Button onClick={refetch}>
              Refresh
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};