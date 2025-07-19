import { Card, CardContent, CardHeader, CardTitle } from '@imagine-creator/ui';
import { TrendingUp } from 'lucide-react';

export function UserGrowthChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="h-5 w-5" />
          <span>User Growth</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <div className="text-4xl font-bold text-primary mb-2">+23%</div>
            <div className="text-sm">User growth this month</div>
            <div className="text-xs mt-2">Chart visualization would go here</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
