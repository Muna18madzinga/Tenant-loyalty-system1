import { Alert, AlertDescription, AlertTitle } from '../../../components/ui/Alert';
import { AlertCircle, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

type AlertType = {
  id: string;
  type: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  date: string;
};

interface AlertsSectionProps {
  alerts: AlertType[];
}

const getAlertVariant = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'destructive';
    case 'medium':
      return 'warning';
    case 'low':
    default:
      return 'default';
  }
};

const getAlertIcon = (type: string) => {
  switch (type) {
    case 'payment':
      return <AlertCircle className="h-5 w-5" />;
    case 'complaint':
      return <AlertTriangle className="h-5 w-5" />;
    case 'lease':
      return <Info className="h-5 w-5" />;
    default:
      return <CheckCircle2 className="h-5 w-5" />;
  }
};

export const AlertsSection = ({ alerts }: AlertsSectionProps) => {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Alerts & Notifications</h2>
      <div className="space-y-3">
        {alerts.slice(0, 5).map((alert) => (
          <Alert key={alert.id} variant={getAlertVariant(alert.priority)}>
            <div className="flex items-center gap-3">
              <div className="mt-0.5">
                {getAlertIcon(alert.type)}
              </div>
              <div>
                <AlertTitle className="capitalize">
                  {alert.type === 'lease' ? 'Lease Update' : 
                   alert.type === 'payment' ? 'Payment Alert' : 
                   alert.type === 'complaint' ? 'Complaint Update' : 'Notification'}
                </AlertTitle>
                <AlertDescription>
                  {alert.message}
                </AlertDescription>
                <div className="mt-1 text-xs text-muted-foreground">
                  {new Date(alert.date).toLocaleString()}
                </div>
              </div>
            </div>
          </Alert>
        ))}
      </div>
    </div>
  );
};

export default AlertsSection;
