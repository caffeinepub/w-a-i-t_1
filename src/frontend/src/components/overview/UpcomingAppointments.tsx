import { useGetAppointmentsByStatus } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

export default function UpcomingAppointments() {
  const { data: scheduled = [] } = useGetAppointmentsByStatus('scheduled');
  const { data: arrived = [] } = useGetAppointmentsByStatus('arrived');

  const upcoming = [...scheduled, ...arrived]
    .sort((a, b) => Number(a.time - b.time))
    .slice(0, 10);

  const formatTime = (time: bigint) => {
    const date = new Date(Number(time / BigInt(1_000_000)));
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Appointments</CardTitle>
        <CardDescription>Next appointments in queue</CardDescription>
      </CardHeader>
      <CardContent>
        {upcoming.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No upcoming appointments</p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((appointment) => (
              <div
                key={appointment.id.toString()}
                className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex flex-col">
                    <span className="font-medium">OP #{appointment.id.toString()}</span>
                    <span className="text-sm text-muted-foreground capitalize">
                      {appointment.department}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">
                    {formatTime(appointment.time)}
                  </span>
                  <Badge variant={appointment.status === 'arrived' ? 'default' : 'secondary'}>
                    {appointment.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
