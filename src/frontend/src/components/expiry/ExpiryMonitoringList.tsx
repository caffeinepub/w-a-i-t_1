import { useGetExpiringAppointments, useGetAppointmentsByStatus } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Clock } from 'lucide-react';
import AppointmentActions from '../slots/AppointmentActions';

export default function ExpiryMonitoringList() {
  // 10 minutes in nanoseconds (for appointments expiring within 10 minutes)
  const tenMinutes = BigInt(10 * 60 * 1000 * 1_000_000);
  const { data: expiring = [] } = useGetExpiringAppointments(tenMinutes);
  const { data: expired = [] } = useGetAppointmentsByStatus('expired');

  const formatTime = (time: bigint) => {
    const date = new Date(Number(time / BigInt(1_000_000)));
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getTimeUntilExpiry = (appointment: any) => {
    // Use windowEnd if available, otherwise calculate as time + 10 minutes
    const windowEndTime = appointment.windowEnd 
      ? Number(appointment.windowEnd / BigInt(1_000_000))
      : Number(appointment.time / BigInt(1_000_000)) + 10 * 60 * 1000;
    
    const now = Date.now();
    const minutesLeft = Math.floor((windowEndTime - now) / (60 * 1000));
    return minutesLeft;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            Expiring Soon
          </CardTitle>
          <CardDescription>
            Appointments within their 10-minute window that will expire soon
          </CardDescription>
        </CardHeader>
        <CardContent>
          {expiring.length === 0 ? (
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription>
                No appointments currently expiring
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-3">
              {expiring.map((appointment) => {
                const minutesLeft = getTimeUntilExpiry(appointment);
                return (
                  <div
                    key={appointment.id.toString()}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-semibold">OP #{appointment.id.toString()}</span>
                        <Badge variant="secondary" className="capitalize">
                          {appointment.department}
                        </Badge>
                        <Badge variant="destructive">
                          {minutesLeft > 0 ? `${minutesLeft} min left` : 'Expiring now'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Window starts: {formatTime(appointment.time)}
                        {appointment.windowEnd && ` • Ends: ${formatTime(appointment.windowEnd)}`}
                      </p>
                    </div>
                    <AppointmentActions appointment={appointment} />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recently Expired</CardTitle>
          <CardDescription>
            Appointments that expired due to no-show
          </CardDescription>
        </CardHeader>
        <CardContent>
          {expired.length === 0 ? (
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription>
                No expired appointments today
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-3">
              {expired.map((appointment) => (
                <div
                  key={appointment.id.toString()}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-semibold">OP #{appointment.id.toString()}</span>
                      <Badge variant="secondary" className="capitalize">
                        {appointment.department}
                      </Badge>
                      <Badge variant="destructive">Expired</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Was scheduled: {formatTime(appointment.time)}
                    </p>
                  </div>
                  <AppointmentActions appointment={appointment} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
