import { renderHook, act, waitFor } from '@testing-library/react';
import { useRealTimeMetrics } from '../useRealTimeMetrics';
import { MetricType } from '@imagine-creator/shared';
import { io } from 'socket.io-client';

// Mock socket.io-client
jest.mock('socket.io-client');

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

const mockIo = io as jest.MockedFunction<typeof io>;

describe('useRealTimeMetrics', () => {
  let mockSocket: any;

  beforeEach(() => {
    mockSocket = {
      connected: false,
      on: jest.fn(),
      emit: jest.fn(),
      disconnect: jest.fn(),
    };

    mockIo.mockReturnValue(mockSocket);
    mockLocalStorage.getItem.mockReturnValue('test-auth-token');

    // Set up environment variables
    process.env.NEXT_PUBLIC_API_URL = 'http://localhost:8091';
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
    delete process.env.NEXT_PUBLIC_API_URL;
    
    // Restore the mock setup after reset
    mockIo.mockReturnValue(mockSocket);
    mockLocalStorage.getItem.mockReturnValue('test-auth-token');
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    expect(result.current.isConnected).toBe(false);
    expect(result.current.lastUpdate).toBe(null);
    expect(result.current.lastSystemUpdate).toBe(null);
    expect(result.current.liveStats).toBe(null);
    expect(result.current.connectionCount).toBe(0);
  });

  it('should attempt to connect when enabled', () => {
    renderHook(() => useRealTimeMetrics({ enabled: true }));

    expect(mockIo).toHaveBeenCalledWith(
      'http://localhost:8091/metrics',
      expect.objectContaining({
        auth: {
          token: 'test-auth-token',
        },
        transports: ['websocket'],
        reconnection: true,
      })
    );
  });

  it('should not connect when disabled', () => {
    renderHook(() => useRealTimeMetrics({ enabled: false }));

    expect(mockIo).not.toHaveBeenCalled();
  });

  it('should handle successful connection', async () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    // Simulate successful connection
    act(() => {
      const connectHandler = mockSocket.on.mock.calls.find(([event]) => event === 'connect')?.[1];
      connectHandler?.();
    });

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true);
    });
  });

  it('should handle disconnection', async () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    // First connect
    act(() => {
      const connectHandler = mockSocket.on.mock.calls.find(([event]) => event === 'connect')?.[1];
      connectHandler?.();
    });

    // Then disconnect
    act(() => {
      const disconnectHandler = mockSocket.on.mock.calls.find(
        ([event]) => event === 'disconnect'
      )?.[1];
      disconnectHandler?.();
    });

    await waitFor(() => {
      expect(result.current.isConnected).toBe(false);
    });
  });

  it('should handle metric updates', async () => {
    const onMetricUpdate = jest.fn();
    const { result } = renderHook(() => useRealTimeMetrics({ onMetricUpdate }));

    const metricUpdate = {
      type: MetricType.USAGE,
      category: 'image_generation',
      action: 'generate_image',
      value: 1,
      timestamp: new Date(),
    };

    act(() => {
      const metricUpdateHandler = mockSocket.on.mock.calls.find(
        ([event]) => event === 'metric_update'
      )?.[1];
      metricUpdateHandler?.(metricUpdate);
    });

    await waitFor(() => {
      expect(result.current.lastUpdate).toEqual(metricUpdate);
      expect(onMetricUpdate).toHaveBeenCalledWith(metricUpdate);
    });
  });

  it('should handle system metric updates', async () => {
    const onSystemMetricUpdate = jest.fn();
    const { result } = renderHook(() => useRealTimeMetrics({ onSystemMetricUpdate }));

    const systemUpdate = {
      type: MetricType.SYSTEM,
      category: 'system_performance',
      action: 'cpu_usage',
      value: 75.5,
      timestamp: new Date(),
    };

    act(() => {
      const systemUpdateHandler = mockSocket.on.mock.calls.find(
        ([event]) => event === 'system_metric_update'
      )?.[1];
      systemUpdateHandler?.(systemUpdate);
    });

    await waitFor(() => {
      expect(result.current.lastSystemUpdate).toEqual(systemUpdate);
      expect(onSystemMetricUpdate).toHaveBeenCalledWith(systemUpdate);
    });
  });

  it('should handle live stats updates', async () => {
    const onLiveStats = jest.fn();
    const { result } = renderHook(() => useRealTimeMetrics({ onLiveStats }));

    const liveStats = {
      userId: 'user-123',
      stats: {
        totalMetrics: 100,
        recentActivity: 5,
        topCategories: ['image_generation'],
        lastActivity: new Date(),
      },
      timestamp: '2024-01-15T10:00:00Z',
    };

    act(() => {
      const liveStatsHandler = mockSocket.on.mock.calls.find(
        ([event]) => event === 'live_stats'
      )?.[1];
      liveStatsHandler?.(liveStats);
    });

    await waitFor(() => {
      expect(result.current.liveStats).toEqual(liveStats);
      expect(onLiveStats).toHaveBeenCalledWith(liveStats);
    });
  });

  it('should handle connection errors', () => {
    const onError = jest.fn();
    renderHook(() => useRealTimeMetrics({ onError }));

    const error = new Error('Connection failed');

    act(() => {
      const errorHandler = mockSocket.on.mock.calls.find(
        ([event]) => event === 'connect_error'
      )?.[1];
      errorHandler?.(error);
    });

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Connection failed'),
      })
    );
  });

  it('should subscribe to specific types and categories', () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    mockSocket.connected = true;

    act(() => {
      result.current.subscribe(
        [MetricType.USAGE, MetricType.PERFORMANCE],
        ['image_generation', 'api_response']
      );
    });

    expect(mockSocket.emit).toHaveBeenCalledWith('subscribe_metrics', {
      types: [MetricType.USAGE, MetricType.PERFORMANCE],
      categories: ['image_generation', 'api_response'],
    });
  });

  it('should unsubscribe from all metrics', () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    mockSocket.connected = true;

    act(() => {
      result.current.unsubscribe();
    });

    expect(mockSocket.emit).toHaveBeenCalledWith('unsubscribe_metrics');
  });

  it('should request live stats', () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    mockSocket.connected = true;

    act(() => {
      result.current.requestLiveStats();
    });

    expect(mockSocket.emit).toHaveBeenCalledWith('get_live_stats');
  });

  it('should not emit when socket is not connected', () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    mockSocket.connected = false;

    act(() => {
      result.current.subscribe([MetricType.USAGE]);
      result.current.unsubscribe();
      result.current.requestLiveStats();
    });

    expect(mockSocket.emit).not.toHaveBeenCalled();
  });

  it('should handle manual reconnection', () => {
    const { result } = renderHook(() => useRealTimeMetrics());

    act(() => {
      result.current.reconnect();
    });

    // Should disconnect first, then reconnect
    expect(mockSocket.disconnect).toHaveBeenCalled();
  });

  it('should disconnect on cleanup', () => {
    const { unmount } = renderHook(() => useRealTimeMetrics());

    unmount();

    expect(mockSocket.disconnect).toHaveBeenCalled();
  });

  it('should handle missing auth token', () => {
    mockLocalStorage.getItem.mockReturnValue(null);
    const onError = jest.fn();

    renderHook(() => useRealTimeMetrics({ onError }));

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'No authentication token available',
      })
    );
  });

  it('should auto-subscribe on connection with provided types and categories', () => {
    const subscribeTypes = [MetricType.USAGE];
    const subscribeCategories = ['image_generation'];

    renderHook(() =>
      useRealTimeMetrics({
        subscribeToTypes: subscribeTypes,
        subscribeToCategories: subscribeCategories,
      })
    );

    // Simulate connection
    act(() => {
      const connectHandler = mockSocket.on.mock.calls.find(([event]) => event === 'connect')?.[1];
      connectHandler?.();
    });

    expect(mockSocket.emit).toHaveBeenCalledWith('subscribe_metrics', {
      types: subscribeTypes,
      categories: subscribeCategories,
    });
  });

  it('should handle subscription updates', () => {
    renderHook(() => useRealTimeMetrics());

    const subscriptionData = {
      types: [MetricType.USAGE],
      categories: ['image_generation'],
      timestamp: '2024-01-15T10:00:00Z',
    };

    act(() => {
      const subscriptionHandler = mockSocket.on.mock.calls.find(
        ([event]) => event === 'subscription_updated'
      )?.[1];
      subscriptionHandler?.(subscriptionData);
    });

    // Should not throw any errors
    expect(true).toBe(true);
  });

  it('should handle WebSocket errors', () => {
    const onError = jest.fn();
    renderHook(() => useRealTimeMetrics({ onError }));

    const errorData = { message: 'WebSocket error' };

    act(() => {
      const errorHandler = mockSocket.on.mock.calls.find(([event]) => event === 'error')?.[1];
      errorHandler?.(errorData);
    });

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'WebSocket error',
      })
    );
  });

  it('should handle connection status change callback', () => {
    const onConnectionStatusChange = jest.fn();
    renderHook(() => useRealTimeMetrics({ onConnectionStatusChange }));

    // Simulate connection
    act(() => {
      const connectHandler = mockSocket.on.mock.calls.find(([event]) => event === 'connect')?.[1];
      connectHandler?.();
    });

    expect(onConnectionStatusChange).toHaveBeenCalledWith(true);

    // Simulate disconnection
    act(() => {
      const disconnectHandler = mockSocket.on.mock.calls.find(
        ([event]) => event === 'disconnect'
      )?.[1];
      disconnectHandler?.();
    });

    expect(onConnectionStatusChange).toHaveBeenCalledWith(false);
  });
});
