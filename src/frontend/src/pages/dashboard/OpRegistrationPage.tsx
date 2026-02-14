import SubscriptionGate from '../../components/subscription/SubscriptionGate';
import OpRegistrationForm from '../../components/op/OpRegistrationForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export default function OpRegistrationPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">OP Registration</h1>
        <p className="text-muted-foreground mt-1">
          Register new outpatient appointments for today
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Booking Rules:</strong> Only same-day appointments in IST are allowed. 
          Appointments can be booked from 06:00 AM to 11:00 PM IST and must be in the future. 
          Each appointment has a 10-minute window and automatically expires if the patient doesn't arrive within that window. 
          Maximum 2 appointments allowed per 10-minute slot.
        </AlertDescription>
      </Alert>

      <SubscriptionGate>
        <Card>
          <CardHeader>
            <CardTitle>New Patient Registration</CardTitle>
            <CardDescription>
              Enter patient details to generate OP code and appointment time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <OpRegistrationForm />
          </CardContent>
        </Card>
      </SubscriptionGate>
    </div>
  );
}
