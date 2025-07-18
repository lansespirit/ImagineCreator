import { Card, CardContent, CardHeader, CardTitle } from '@imagine-creator/ui';
import { Clock, User, FileText, Image } from 'lucide-react';

const activities = [
  {
    id: 1,
    user: 'John Doe',
    action: 'created a new template',
    template: 'Cyberpunk Portrait',
    timestamp: '2 minutes ago',
    icon: FileText,
  },
  {
    id: 2,
    user: 'Jane Smith',
    action: 'generated an image',
    template: 'Fantasy Landscape',
    timestamp: '5 minutes ago',
    icon: Image,
  },
  {
    id: 3,
    user: 'Bob Johnson',
    action: 'registered as new user',
    template: '',
    timestamp: '10 minutes ago',
    icon: User,
  },
  {
    id: 4,
    user: 'Alice Brown',
    action: 'updated template',
    template: 'Modern Logo Design',
    timestamp: '15 minutes ago',
    icon: FileText,
  },
  {
    id: 5,
    user: 'Charlie Wilson',
    action: 'generated an image',
    template: 'Abstract Art',
    timestamp: '20 minutes ago',
    icon: Image,
  },
];

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Clock className="h-5 w-5" />
          <span>Recent Activity</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/50">
              <div className="flex-shrink-0">
                <activity.icon className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm">
                  <span className="font-medium">{activity.user}</span>
                  <span className="text-muted-foreground"> {activity.action}</span>
                  {activity.template && (
                    <span className="font-medium"> "{activity.template}"</span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {activity.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}