import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { AggregationPeriod, MetricType } from '@imagine-creator/shared';
import { TrendingUp, BarChart3, PieChart as PieChartIcon } from 'lucide-react';

interface AggregatedMetricsData {
  period: string;
  type: MetricType;
  category: string;
  statistics: {
    count: number;
    average: number;
    total: number;
    minimum: number;
    maximum: number;
  };
}

interface MetricsChartProps {
  data: AggregatedMetricsData[];
  period: AggregationPeriod;
  detailed?: boolean;
  className?: string;
}

type ChartType = 'line' | 'area' | 'bar' | 'pie';

export const MetricsChart: React.FC<MetricsChartProps> = ({ 
  data, 
  period, 
  detailed = false,
  className 
}) => {
  const [chartType, setChartType] = React.useState<ChartType>('line');
  const [selectedMetric, setSelectedMetric] = React.useState<'count' | 'total' | 'average'>('count');

  // Process data for time series charts
  const timeSeriesData = useMemo(() => {
    const grouped = data.reduce((acc, item) => {
      const key = item.period;
      if (!acc[key]) {
        acc[key] = {
          period: key,
          date: new Date(item.period).toLocaleDateString(),
        };
      }

      // Group by type and category
      const metricKey = `${item.type}_${item.category}`;
      acc[key][metricKey] = item.statistics[selectedMetric];
      
      return acc;
    }, {} as Record<string, any>);

    return Object.values(grouped).sort((a, b) => 
      new Date(a.period).getTime() - new Date(b.period).getTime()
    );
  }, [data, selectedMetric]);

  // Get unique metric keys for legend
  const metricKeys = useMemo(() => {
    const keys = new Set<string>();
    data.forEach(item => {
      keys.add(`${item.type}_${item.category}`);
    });
    return Array.from(keys);
  }, [data]);

  // Color palette for charts
  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
    '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'
  ];

  // Process data for pie chart
  const pieData = useMemo(() => {
    const categoryTotals = data.reduce((acc, item) => {
      const key = item.category;
      if (!acc[key]) {
        acc[key] = 0;
      }
      acc[key] += item.statistics[selectedMetric];
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals).map(([category, value], index) => ({
      name: category.replace(/_/g, ' '),
      value,
      color: colors[index % colors.length],
    }));
  }, [data, selectedMetric]);

  // Format period label
  const formatPeriodLabel = (period: string): string => {
    const date = new Date(period);
    switch (period) {
      case AggregationPeriod.HOUR:
        return date.toLocaleString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          hour: 'numeric' 
        });
      case AggregationPeriod.DAY:
        return date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
      case AggregationPeriod.WEEK:
        return `Week of ${date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        })}`;
      case AggregationPeriod.MONTH:
        return date.toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long' 
        });
      default:
        return date.toLocaleDateString();
    }
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">
            {formatPeriodLabel(label)}
          </p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.dataKey.replace(/_/g, ' ')}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Render the appropriate chart
  const renderChart = () => {
    if (chartType === 'pie') {
      return (
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    const chartProps = {
      width: '100%',
      height: 400,
      data: timeSeriesData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    };

    switch (chartType) {
      case 'area':
        return (
          <ResponsiveContainer {...chartProps}>
            <AreaChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {metricKeys.map((key, index) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stackId="1"
                  stroke={colors[index % colors.length]}
                  fill={colors[index % colors.length]}
                  fillOpacity={0.6}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer {...chartProps}>
            <BarChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {metricKeys.map((key, index) => (
                <Bar
                  key={key}
                  dataKey={key}
                  fill={colors[index % colors.length]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      default: // line
        return (
          <ResponsiveContainer {...chartProps}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {metricKeys.map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={colors[index % colors.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  if (!data || data.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center text-gray-500">
          No data available for chart visualization
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {detailed && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Chart controls */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Chart Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={chartType} onValueChange={(value) => setChartType(value as ChartType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="area">Area Chart</SelectItem>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                  <SelectItem value="pie">Pie Chart</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Metric</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedMetric} onValueChange={(value) => setSelectedMetric(value as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="count">Count</SelectItem>
                  <SelectItem value="total">Total</SelectItem>
                  <SelectItem value="average">Average</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Summary stats */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Total Data Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{data.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Unique Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{new Set(data.map(d => d.category)).size}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {chartType === 'pie' ? (
              <PieChartIcon className="h-5 w-5" />
            ) : (
              <BarChart3 className="h-5 w-5" />
            )}
            Metrics Visualization
            <span className="text-sm font-normal text-gray-500">
              ({selectedMetric} by {period})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>
    </div>
  );
};