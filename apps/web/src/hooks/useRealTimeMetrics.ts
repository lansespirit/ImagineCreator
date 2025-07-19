import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { MetricType } from '@imagine-creator/shared/client';

interface MetricUpdate {
  type: MetricType;
  category: string;
  action: string;
  value: number;
  timestamp: Date;
}

interface SystemMetricUpdate extends MetricUpdate {
  type: MetricType.SYSTEM;
}

interface LiveStats {
  userId: string;
  stats: {
    totalMetrics: number;
    recentActivity: number;
    topCategories: string[];
    lastActivity: Date | null;
  };
  timestamp: string;
}

interface UseRealTimeMetricsOptions {
  enabled?: boolean;
  autoReconnect?: boolean;
  subscribeToTypes?: MetricType[];
  subscribeToCategories?: string[];
  onMetricUpdate?: (update: MetricUpdate) => void;
  onSystemMetricUpdate?: (update: SystemMetricUpdate) => void;
  onLiveStats?: (stats: LiveStats) => void;
  onConnectionStatusChange?: (connected: boolean) => void;
  onError?: (error: Error) => void;
}

interface UseRealTimeMetricsReturn {
  isConnected: boolean;
  lastUpdate: MetricUpdate | null;
  lastSystemUpdate: SystemMetricUpdate | null;
  liveStats: LiveStats | null;
  connectionCount: number;
  subscribe: (types?: MetricType[], categories?: string[]) => void;
  unsubscribe: () => void;
  requestLiveStats: () => void;
  reconnect: () => void;
  disconnect: () => void;
}

export const useRealTimeMetrics = (
  options: UseRealTimeMetricsOptions = {}
): UseRealTimeMetricsReturn => {
  const {
    enabled = true,
    autoReconnect = true,
    subscribeToTypes = [],
    subscribeToCategories = [],
    onMetricUpdate,
    onSystemMetricUpdate,
    onLiveStats,
    onConnectionStatusChange,
    onError,
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<MetricUpdate | null>(null);
  const [lastSystemUpdate, setLastSystemUpdate] = useState<SystemMetricUpdate | null>(null);
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null);
  const [connectionCount, setConnectionCount] = useState(0);

  const socketRef = useRef<Socket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000; // 3 seconds

  // Get auth token from storage or auth context
  const getAuthToken = useCallback(() => {
    // This should be replaced with your actual auth token retrieval method
    return localStorage.getItem('authToken') || '';
  }, []);

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      return;
    }

    try {
      const token = getAuthToken();
      if (!token) {
        onError?.(new Error('No authentication token available'));
        return;
      }

      const socket = io(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8091'}/metrics`, {
        auth: {
          token,
        },
        transports: ['websocket'],
        reconnection: autoReconnect,
        reconnectionAttempts: maxReconnectAttempts,
        reconnectionDelay: reconnectDelay,
      });

      socketRef.current = socket;

      // Connection event handlers
      socket.on('connect', () => {
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
        onConnectionStatusChange?.(true);

        // Auto-subscribe if types or categories are specified
        if (subscribeToTypes.length > 0 || subscribeToCategories.length > 0) {
          subscribe(subscribeToTypes, subscribeToCategories);
        }
      });

      socket.on('disconnect', () => {
        setIsConnected(false);
        onConnectionStatusChange?.(false);
      });

      socket.on('connect_error', error => {
        onError?.(new Error(`Connection failed: ${error.message}`));

        if (autoReconnect && reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectDelay * reconnectAttemptsRef.current);
        }
      });

      // Metrics event handlers
      socket.on('metric_update', (update: MetricUpdate) => {
        setLastUpdate(update);
        onMetricUpdate?.(update);
      });

      socket.on('system_metric_update', (update: SystemMetricUpdate) => {
        setLastSystemUpdate(update);
        onSystemMetricUpdate?.(update);
      });

      socket.on('live_stats', (stats: LiveStats) => {
        setLiveStats(stats);
        onLiveStats?.(stats);
      });

      socket.on('subscription_updated', data => {
        console.log('Subscription updated:', data);
      });

      socket.on('error', error => {
        onError?.(new Error(error.message));
      });

      // Heartbeat
      socket.on('pong', data => {
        console.log('Heartbeat received:', data.timestamp);
      });
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error('Failed to connect'));
    }
  }, [
    getAuthToken,
    autoReconnect,
    subscribeToTypes,
    subscribeToCategories,
    onMetricUpdate,
    onSystemMetricUpdate,
    onLiveStats,
    onConnectionStatusChange,
    onError,
  ]);

  // Subscribe to specific metric types and categories
  const subscribe = useCallback((types?: MetricType[], categories?: string[]) => {
    if (!socketRef.current?.connected) {
      return;
    }

    socketRef.current.emit('subscribe_metrics', {
      types: types || [],
      categories: categories || [],
    });
  }, []);

  // Unsubscribe from all metrics
  const unsubscribe = useCallback(() => {
    if (!socketRef.current?.connected) {
      return;
    }

    socketRef.current.emit('unsubscribe_metrics');
  }, []);

  // Request live statistics
  const requestLiveStats = useCallback(() => {
    if (!socketRef.current?.connected) {
      return;
    }

    socketRef.current.emit('get_live_stats');
  }, []);

  // Manual reconnect
  const reconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    setTimeout(connect, 100);
  }, [connect]);

  // Disconnect
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    setIsConnected(false);
    setLastUpdate(null);
    setLastSystemUpdate(null);
    setLiveStats(null);
  }, []);

  // Send periodic pings for connection health
  useEffect(() => {
    if (!isConnected || !socketRef.current) {
      return;
    }

    const pingInterval = setInterval(() => {
      socketRef.current?.emit('ping');
    }, 30000); // Every 30 seconds

    return () => clearInterval(pingInterval);
  }, [isConnected]);

  // Initialize connection
  useEffect(() => {
    if (enabled) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  // Update connection count (mock implementation)
  useEffect(() => {
    if (isConnected) {
      // In a real implementation, this might come from the server
      setConnectionCount(prev => prev + 1);
    }
  }, [isConnected]);

  return {
    isConnected,
    lastUpdate,
    lastSystemUpdate,
    liveStats,
    connectionCount,
    subscribe,
    unsubscribe,
    requestLiveStats,
    reconnect,
    disconnect,
  };
};

// Helper hook for specific metric type subscriptions
export const useRealTimeUsageMetrics = (
  categories?: string[],
  onUpdate?: (update: MetricUpdate) => void
) => {
  return useRealTimeMetrics({
    subscribeToTypes: [MetricType.USAGE],
    subscribeToCategories: categories,
    onMetricUpdate: onUpdate,
  });
};

export const useRealTimePerformanceMetrics = (
  categories?: string[],
  onUpdate?: (update: MetricUpdate) => void
) => {
  return useRealTimeMetrics({
    subscribeToTypes: [MetricType.PERFORMANCE],
    subscribeToCategories: categories,
    onMetricUpdate: onUpdate,
  });
};

export const useRealTimeActivityMetrics = (
  categories?: string[],
  onUpdate?: (update: MetricUpdate) => void
) => {
  return useRealTimeMetrics({
    subscribeToTypes: [MetricType.USER_ACTIVITY],
    subscribeToCategories: categories,
    onMetricUpdate: onUpdate,
  });
};

export const useRealTimeSystemMetrics = (onUpdate?: (update: SystemMetricUpdate) => void) => {
  return useRealTimeMetrics({
    subscribeToTypes: [MetricType.SYSTEM],
    onSystemMetricUpdate: onUpdate,
  });
};
