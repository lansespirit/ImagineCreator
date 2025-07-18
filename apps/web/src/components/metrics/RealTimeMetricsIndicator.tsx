import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Zap, 
  TrendingUp,
  Clock,
  AlertCircle
} from 'lucide-react';
import { MetricType } from '@imagine-creator/shared';
import { useRealTimeMetrics } from '@/hooks/useRealTimeMetrics';

interface RealTimeMetricsIndicatorProps {
  subscribeToTypes?: MetricType[];
  subscribeToCategories?: string[];
  showRecentUpdates?: boolean;
  maxRecentUpdates?: number;
  className?: string;
}

export const RealTimeMetricsIndicator: React.FC<RealTimeMetricsIndicatorProps> = ({
  subscribeToTypes = [],
  subscribeToCategories = [],
  showRecentUpdates = true,
  maxRecentUpdates = 10,
  className,
}) => {
  const [recentUpdates, setRecentUpdates] = useState<Array<{
    id: string;
    type: MetricType;
    category: string;
    action: string;
    value: number;
    timestamp: Date;
  }>>([]);

  const {
    isConnected,
    lastUpdate,
    lastSystemUpdate,
    liveStats,
    subscribe,
    unsubscribe,
    requestLiveStats,
    reconnect,
  } = useRealTimeMetrics({
    subscribeToTypes,
    subscribeToCategories,
    onMetricUpdate: (update) => {
      if (showRecentUpdates) {
        setRecentUpdates(prev => [
          {
            id: `${Date.now()}-${Math.random()}`,
            ...update,
          },
          ...prev.slice(0, maxRecentUpdates - 1),
        ]);
      }
    },
    onSystemMetricUpdate: (update) => {
      if (showRecentUpdates) {
        setRecentUpdates(prev => [
          {
            id: `${Date.now()}-${Math.random()}`,
            ...update,
          },
          ...prev.slice(0, maxRecentUpdates - 1),
        ]);
      }
    },
    onConnectionStatusChange: (connected) => {
      if (connected) {
        // Request live stats when connected
        setTimeout(() => requestLiveStats(), 1000);
      }
    },
  });

  // Auto-request live stats periodically
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      requestLiveStats();
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [isConnected, requestLiveStats]);

  // Format timestamp for display
  const formatTimestamp = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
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

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Real-Time Metrics
          </div>
          <div className="flex items-center gap-2">
            {isConnected ? (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <Wifi className="h-3 w-3 mr-1" />
                Connected
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                <WifiOff className="h-3 w-3 mr-1" />
                Disconnected
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={reconnect}
              disabled={isConnected}
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Connection Status */}
        {!isConnected && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <span className="text-sm text-red-700">
              Real-time updates are not available. Click refresh to reconnect.
            </span>
          </div>
        )}

        {/* Live Stats */}
        {liveStats && (
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  Total Metrics
                </span>
              </div>
              <p className="text-lg font-bold text-blue-900">
                {liveStats.stats.totalMetrics}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">
                  Recent Activity
                </span>
              </div>
              <p className="text-lg font-bold text-green-900">
                {liveStats.stats.recentActivity}
              </p>
            </div>
          </div>
        )}

        {/* Last Update */}
        {(lastUpdate || lastSystemUpdate) && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">
                Latest Update
              </span>
            </div>
            {lastUpdate && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge className={getMetricTypeColor(lastUpdate.type)}>
                    {lastUpdate.type}
                  </Badge>
                  <span className="text-sm text-gray-600">
                    {lastUpdate.category} • {lastUpdate.action}
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  {formatTimestamp(lastUpdate.timestamp)}
                </span>
              </div>
            )}
            {lastSystemUpdate && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge className={getMetricTypeColor(lastSystemUpdate.type)}>
                    {lastSystemUpdate.type}
                  </Badge>
                  <span className="text-sm text-gray-600">
                    {lastSystemUpdate.category} • {lastSystemUpdate.action}
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  {formatTimestamp(lastSystemUpdate.timestamp)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Recent Updates */}
        {showRecentUpdates && recentUpdates.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Recent Updates
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {recentUpdates.map((update) => (
                <div
                  key={update.id}
                  className="flex items-center justify-between p-2 bg-white border rounded text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Badge className={getMetricTypeColor(update.type)} variant="outline">
                      {update.type}
                    </Badge>
                    <span className="text-gray-600">
                      {update.category}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-700">
                      {update.action}
                    </span>
                    <span className="font-mono text-gray-500">
                      ({update.value})
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {formatTimestamp(update.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Subscription Controls */}
        <div className="flex items-center gap-2 pt-2 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => subscribe(subscribeToTypes, subscribeToCategories)}
            disabled={!isConnected}
          >
            Subscribe
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={unsubscribe}
            disabled={!isConnected}
          >
            Unsubscribe
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={requestLiveStats}
            disabled={!isConnected}
          >
            Refresh Stats
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};