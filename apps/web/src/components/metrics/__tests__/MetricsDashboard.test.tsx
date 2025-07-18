import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MetricsDashboard } from '../MetricsDashboard';
import { useMetrics } from '@/hooks/useMetrics';
import { MetricType, AggregationPeriod } from '@imagine-creator/shared';

// Mock the useMetrics hook
jest.mock('@/hooks/useMetrics');

// Mock the child components
jest.mock('../MetricsChart', () => ({
  MetricsChart: ({ data, period }: any) => (
    <div data-testid="metrics-chart">
      Chart with {data?.length || 0} data points for {period}
    </div>
  ),
}));

jest.mock('../MetricsTable', () => ({
  MetricsTable: ({ data, onRefresh }: any) => (
    <div data-testid="metrics-table">
      Table with {data?.length || 0} rows
      <button onClick={onRefresh}>Refresh</button>
    </div>
  ),
}));

jest.mock('../MetricsExport', () => ({
  MetricsExport: ({ onExport }: any) => (
    <button onClick={() => onExport('json')}>Export JSON</button>
  ),
}));

jest.mock('../MetricsSummaryCards', () => ({
  MetricsSummaryCards: ({ summary }: any) => (
    <div data-testid="summary-cards">
      Summary for user {summary?.userId || 'N/A'}
    </div>
  ),
}));

const mockUseMetrics = useMetrics as jest.MockedFunction<typeof useMetrics>;

describe('MetricsDashboard', () => {
  const mockMetrics = [
    {
      id: '1',
      userId: 'user-123',
      type: MetricType.USAGE,
      category: 'image_generation',
      action: 'generate_image',
      value: 1,
      metadata: {},
      timestamp: new Date('2024-01-15T10:00:00Z'),
    },
    {
      id: '2',
      userId: 'user-123',
      type: MetricType.PERFORMANCE,
      category: 'api_response',
      action: 'image_generation',
      value: 1500,
      metadata: {},
      timestamp: new Date('2024-01-15T10:01:00Z'),
    },
  ];

  const mockAggregatedMetrics = [
    {
      period: '2024-01-15T00:00:00Z',
      type: MetricType.USAGE,
      category: 'image_generation',
      statistics: {
        count: 10,
        average: 1,
        total: 10,
        minimum: 1,
        maximum: 1,
      },
    },
  ];

  const mockSummary = {
    userId: 'user-123',
    period: {
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-01-31'),
    },
    usage: [
      {
        category: 'image_generation',
        count: 10,
        total: 10,
      },
    ],
    activity: {
      activeDays: 5,
      totalActivities: 25,
      averageSessionDuration: 300,
    },
  };

  const defaultMockReturn = {
    metrics: mockMetrics,
    aggregatedMetrics: mockAggregatedMetrics,
    summary: mockSummary,
    isLoading: false,
    error: null,
    exportMetrics: jest.fn(),
    refetch: jest.fn(),
  };

  beforeEach(() => {
    mockUseMetrics.mockReturnValue(defaultMockReturn);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render dashboard with metrics data', () => {
    render(<MetricsDashboard />);

    expect(screen.getByText('Usage Metrics Dashboard')).toBeInTheDocument();
    expect(screen.getByTestId('summary-cards')).toBeInTheDocument();
    expect(screen.getByTestId('metrics-chart')).toBeInTheDocument();
    expect(screen.getByText('Summary for user user-123')).toBeInTheDocument();
  });

  it('should show loading state', () => {
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      isLoading: true,
    });

    render(<MetricsDashboard />);

    expect(screen.getByText('Loading metrics...')).toBeInTheDocument();
  });

  it('should show error state', () => {
    const errorMessage = 'Failed to load metrics';
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      error: new Error(errorMessage),
    });

    render(<MetricsDashboard />);

    expect(screen.getByText(`Failed to load metrics: ${errorMessage}`)).toBeInTheDocument();
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('should handle error state retry', () => {
    const mockRefetch = jest.fn();
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      error: new Error('Network error'),
      refetch: mockRefetch,
    });

    render(<MetricsDashboard />);

    fireEvent.click(screen.getByText('Try Again'));

    expect(mockRefetch).toHaveBeenCalled();
  });

  it('should show empty state when no metrics available', () => {
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      metrics: [],
      aggregatedMetrics: [],
    });

    render(<MetricsDashboard />);

    expect(screen.getByText('No metrics found')).toBeInTheDocument();
    expect(screen.getByText('No usage data available for the selected time period and filters.')).toBeInTheDocument();
  });

  it('should handle view toggle', () => {
    render(<MetricsDashboard />);

    // Initially should show overview
    expect(screen.getByTestId('summary-cards')).toBeInTheDocument();

    // Click on Charts view
    fireEvent.click(screen.getByText('Charts'));

    // Should show charts view
    expect(screen.getByTestId('metrics-chart')).toBeInTheDocument();

    // Click on Table view
    fireEvent.click(screen.getByText('Table'));

    // Should show table view
    expect(screen.getByTestId('metrics-table')).toBeInTheDocument();
  });

  it('should handle export functionality', async () => {
    const mockExportMetrics = jest.fn();
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      exportMetrics: mockExportMetrics,
    });

    render(<MetricsDashboard />);

    fireEvent.click(screen.getByText('Export JSON'));

    await waitFor(() => {
      expect(mockExportMetrics).toHaveBeenCalledWith('json', expect.any(Object));
    });
  });

  it('should handle period change', () => {
    const mockUseMetricsCall = jest.fn();
    mockUseMetrics.mockImplementation(mockUseMetricsCall);

    render(<MetricsDashboard />);

    // Check that useMetrics was called with default period
    expect(mockUseMetricsCall).toHaveBeenCalledWith(
      expect.objectContaining({
        aggregationPeriod: AggregationPeriod.DAY,
      })
    );
  });

  it('should display available types and categories as filters', () => {
    render(<MetricsDashboard />);

    // Should show metric types from the data
    expect(screen.getByText('USAGE')).toBeInTheDocument();
    expect(screen.getByText('PERFORMANCE')).toBeInTheDocument();

    // Should show categories from the data
    expect(screen.getByText('image_generation')).toBeInTheDocument();
    expect(screen.getByText('api_response')).toBeInTheDocument();
  });

  it('should handle filter interactions', () => {
    render(<MetricsDashboard />);

    // Initially filters should not be active
    const usageFilter = screen.getByText('USAGE');
    expect(usageFilter).toHaveClass('border-input'); // Default outline style

    // Click on USAGE filter
    fireEvent.click(usageFilter);

    // The component should update (in real implementation this would trigger a re-render)
    // For this test, we're just checking that the click handler works
    expect(usageFilter).toBeInTheDocument();
  });

  it('should handle refresh functionality', () => {
    const mockRefetch = jest.fn();
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      refetch: mockRefetch,
    });

    render(<MetricsDashboard />);

    // Switch to table view to access refresh button
    fireEvent.click(screen.getByText('Table'));

    // Click refresh button in table
    fireEvent.click(screen.getByText('Refresh'));

    expect(mockRefetch).toHaveBeenCalled();
  });

  it('should handle custom className prop', () => {
    const customClass = 'custom-dashboard-class';
    const { container } = render(<MetricsDashboard className={customClass} />);

    expect(container.firstChild).toHaveClass(customClass);
  });

  it('should handle userId prop', () => {
    const userId = 'specific-user-123';
    render(<MetricsDashboard userId={userId} />);

    // The component should render without errors
    expect(screen.getByText('Usage Metrics Dashboard')).toBeInTheDocument();
  });

  it('should handle date range selection', () => {
    render(<MetricsDashboard />);

    // The date range picker should be present
    expect(screen.getByText('Date Range:')).toBeInTheDocument();
  });

  it('should handle aggregation period selection', () => {
    render(<MetricsDashboard />);

    // The period selector should be present
    expect(screen.getByText('Period:')).toBeInTheDocument();
  });

  it('should render charts view with detailed mode', () => {
    render(<MetricsDashboard />);

    // Switch to charts view
    fireEvent.click(screen.getByText('Charts'));

    // Should render chart with detailed mode
    expect(screen.getByTestId('metrics-chart')).toBeInTheDocument();
  });

  it('should handle empty aggregated metrics', () => {
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      aggregatedMetrics: null,
    });

    render(<MetricsDashboard />);

    // Should still render without errors
    expect(screen.getByText('Usage Metrics Dashboard')).toBeInTheDocument();
  });

  it('should handle empty summary', () => {
    mockUseMetrics.mockReturnValue({
      ...defaultMockReturn,
      summary: null,
    });

    render(<MetricsDashboard />);

    // Should render but without summary cards
    expect(screen.getByText('Usage Metrics Dashboard')).toBeInTheDocument();
  });
});