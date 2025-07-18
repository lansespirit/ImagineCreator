import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  ChevronDown, 
  ChevronUp, 
  Search, 
  RefreshCw, 
  Filter,
  Eye,
  MoreHorizontal
} from 'lucide-react';
import { MetricsData, MetricType } from '@imagine-creator/shared';

interface MetricsTableProps {
  data: MetricsData[];
  onRefresh?: () => void;
  className?: string;
}

type SortField = 'timestamp' | 'type' | 'category' | 'action' | 'value';
type SortDirection = 'asc' | 'desc';

export const MetricsTable: React.FC<MetricsTableProps> = ({ 
  data, 
  onRefresh,
  className 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedMetric, setSelectedMetric] = useState<MetricsData | null>(null);

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let filtered = data;

    // Apply search filter
    if (searchTerm) {
      filtered = data.filter(item => 
        item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.userId && item.userId.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      // Handle different data types
      if (sortField === 'timestamp') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (sortField === 'value') {
        aValue = Number(aValue);
        bValue = Number(bValue);
      } else {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
      }

      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [data, searchTerm, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentData = filteredAndSortedData.slice(startIndex, endIndex);

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: Date) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Format metadata
  const formatMetadata = (metadata: Record<string, any> | undefined) => {
    if (!metadata || Object.keys(metadata).length === 0) {
      return 'None';
    }

    const entries = Object.entries(metadata);
    if (entries.length === 1) {
      return `${entries[0][0]}: ${entries[0][1]}`;
    }
    
    return `${entries.length} fields`;
  };

  // Get metric type color
  const getMetricTypeColor = (type: MetricType) => {
    switch (type) {
      case MetricType.USAGE:
        return 'bg-blue-100 text-blue-800';
      case MetricType.PERFORMANCE:
        return 'bg-green-100 text-green-800';
      case MetricType.USER_ACTIVITY:
        return 'bg-purple-100 text-purple-800';
      case MetricType.SYSTEM:
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Sort indicator component
  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ChevronDown className="h-4 w-4 text-gray-400" />;
    }
    return sortDirection === 'asc' ? 
      <ChevronUp className="h-4 w-4 text-gray-600" /> : 
      <ChevronDown className="h-4 w-4 text-gray-600" />;
  };

  // Metric details modal/popover content
  const MetricDetails = ({ metric }: { metric: MetricsData }) => (
    <div className="space-y-3">
      <div>
        <h4 className="font-medium text-gray-900">Metric Details</h4>
        <p className="text-sm text-gray-600">ID: {metric.id}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="font-medium text-gray-700">Type:</span>
          <p className="text-gray-600">{metric.type}</p>
        </div>
        <div>
          <span className="font-medium text-gray-700">Category:</span>
          <p className="text-gray-600">{metric.category}</p>
        </div>
        <div>
          <span className="font-medium text-gray-700">Action:</span>
          <p className="text-gray-600">{metric.action}</p>
        </div>
        <div>
          <span className="font-medium text-gray-700">Value:</span>
          <p className="text-gray-600">{metric.value}</p>
        </div>
      </div>
      {metric.metadata && Object.keys(metric.metadata).length > 0 && (
        <div>
          <span className="font-medium text-gray-700">Metadata:</span>
          <div className="mt-1 p-2 bg-gray-50 rounded text-xs">
            <pre className="whitespace-pre-wrap">
              {JSON.stringify(metric.metadata, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Metrics Data
            <Badge variant="secondary">
              {filteredAndSortedData.length} records
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="flex items-center gap-1"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
        
        {/* Search and filters */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search metrics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Show:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="px-2 py-1 border rounded text-sm"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('timestamp')}
                >
                  <div className="flex items-center gap-1">
                    Timestamp
                    <SortIndicator field="timestamp" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center gap-1">
                    Type
                    <SortIndicator field="type" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('category')}
                >
                  <div className="flex items-center gap-1">
                    Category
                    <SortIndicator field="category" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('action')}
                >
                  <div className="flex items-center gap-1">
                    Action
                    <SortIndicator field="action" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('value')}
                >
                  <div className="flex items-center gap-1">
                    Value
                    <SortIndicator field="value" />
                  </div>
                </TableHead>
                <TableHead>Metadata</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentData.map((metric) => (
                <TableRow key={metric.id} className="hover:bg-gray-50">
                  <TableCell className="font-mono text-sm">
                    {formatTimestamp(metric.timestamp)}
                  </TableCell>
                  <TableCell>
                    <Badge className={getMetricTypeColor(metric.type)}>
                      {metric.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    {metric.category}
                  </TableCell>
                  <TableCell>
                    {metric.action}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {metric.value}
                  </TableCell>
                  <TableCell className="max-w-32 truncate text-gray-600">
                    {formatMetadata(metric.metadata)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setSelectedMetric(metric)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-600">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredAndSortedData.length)} of {filteredAndSortedData.length} results
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {filteredAndSortedData.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'No metrics found matching your search.' : 'No metrics data available.'}
          </div>
        )}
      </CardContent>

      {/* Metric Details Modal/Popup */}
      {selectedMetric && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <MetricDetails metric={selectedMetric} />
            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                onClick={() => setSelectedMetric(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};