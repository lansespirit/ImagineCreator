import { Card, CardContent, CardHeader, CardTitle } from '@imagine-creator/ui';
import { BarChart3 } from 'lucide-react';

export function GenerationMetrics() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5" />
          <span>Generation Metrics</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total Generations</span>
            <span className="font-medium">45,678</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Successful Rate</span>
            <span className="font-medium text-green-600">98.5%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Avg. Generation Time</span>
            <span className="font-medium">12.3s</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Queue Length</span>
            <span className="font-medium">23</span>
          </div>
          <div className="h-32 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <div className="text-xs">Performance chart would go here</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
