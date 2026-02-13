import { useGetAppointmentsByStatus } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Clock, CheckCircle, XCircle, Calendar, AlertCircle } from 'lucide-react';

export default function MetricCards() {
  const { data: scheduled = [] } = useGetAppointmentsByStatus('scheduled');
  const { data: arrived = [] } = useGetAppointmentsByStatus('arrived');
  const { data: served = [] } = useGetAppointmentsByStatus('served');
  const { data: expired = [] } = useGetAppointmentsByStatus('expired');

  const total = scheduled.length + arrived.length + served.length + expired.length;
  const waiting = scheduled.length + arrived.length;

  const metrics = [
    {
      title: 'Total Registrations',
      value: total,
      icon: Users,
      description: 'Today',
    },
    {
      title: 'Scheduled',
      value: scheduled.length,
      icon: Calendar,
      description: 'Awaiting arrival',
    },
    {
      title: 'Waiting',
      value: waiting,
      icon: Clock,
      description: 'In queue',
    },
    {
      title: 'Arrived',
      value: arrived.length,
      icon: CheckCircle,
      description: 'Checked in',
    },
    {
      title: 'Served',
      value: served.length,
      icon: CheckCircle,
      description: 'Completed',
    },
    {
      title: 'Expired/No-show',
      value: expired.length,
      icon: XCircle,
      description: 'Missed appointments',
    },
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {metric.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-muted-foreground">
                {metric.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
