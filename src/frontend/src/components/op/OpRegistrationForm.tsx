import { useState } from 'react';
import { useRegisterAppointment } from '../../hooks/useQueries';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const departments = [
  'general',
  'pediatrics',
  'gynecology',
  'orthopedics',
];

export default function OpRegistrationForm() {
  const [patientName, setPatientName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [registeredOpCode, setRegisteredOpCode] = useState<bigint | null>(null);
  const [appointmentTime, setAppointmentTime] = useState<bigint | null>(null);
  const [windowEnd, setWindowEnd] = useState<bigint | null>(null);

  const registerAppointment = useRegisterAppointment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!patientName.trim() || !phoneNumber.trim() || !department) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // Calculate appointment time (10 minutes from now, aligned to 10-minute boundary)
      const nowMs = Date.now();
      const appointmentTimeMs = nowMs + 10 * 60 * 1000;
      
      // Convert to IST (UTC+5:30) for time-of-day calculation
      const istOffsetMs = 5.5 * 60 * 60 * 1000;
      const istTimeMs = appointmentTimeMs + istOffsetMs;
      
      // Get time of day in milliseconds
      const timeOfDayMs = istTimeMs % (24 * 60 * 60 * 1000);
      
      // Check if time is within 06:00-23:00 (6am = 6*60*60*1000ms, 11pm = 23*60*60*1000ms)
      const sixAmMs = 6 * 60 * 60 * 1000;
      const elevenPmMs = 23 * 60 * 60 * 1000;
      
      if (timeOfDayMs < sixAmMs || timeOfDayMs >= elevenPmMs) {
        toast.error('Appointments can only be booked between 06:00 AM and 11:00 PM');
        return;
      }
      
      // Align to 10-minute boundary in IST
      const tenMinutesMs = 10 * 60 * 1000;
      const remainder = timeOfDayMs % tenMinutesMs;
      const alignedIstTimeMs = istTimeMs - remainder;
      
      // Convert back to UTC
      const alignedUtcTimeMs = alignedIstTimeMs - istOffsetMs;
      const appointmentTimeNs = BigInt(alignedUtcTimeMs * 1_000_000);

      const opCode = await registerAppointment.mutateAsync({
        department,
        time: appointmentTimeNs,
      });

      // Calculate window end (10 minutes after appointment time)
      const windowEndNs = appointmentTimeNs + BigInt(10 * 60 * 1000 * 1_000_000);

      setRegisteredOpCode(opCode);
      setAppointmentTime(appointmentTimeNs);
      setWindowEnd(windowEndNs);
      toast.success('Appointment registered successfully!');

      // Reset form
      setPatientName('');
      setPhoneNumber('');
      setDepartment('');
    } catch (error: any) {
      console.error('Registration error:', error);
      const errorMessage = error?.message || 'Failed to register appointment. Please try again.';
      toast.error(errorMessage);
    }
  };

  const formatTime = (time: bigint) => {
    const date = new Date(Number(time / BigInt(1_000_000)));
    return date.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (registeredOpCode && appointmentTime && windowEnd) {
    return (
      <div className="space-y-6">
        <Card className="border-2 border-primary">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-primary mx-auto" />
              <div>
                <h3 className="text-2xl font-bold">Registration Successful!</h3>
                <p className="text-muted-foreground mt-1">
                  Appointment has been scheduled
                </p>
              </div>
              <div className="bg-muted p-6 rounded-lg space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">OP Code</p>
                  <p className="text-3xl font-bold">{registeredOpCode.toString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Appointment Window</p>
                  <p className="text-xl font-semibold">{formatTime(appointmentTime)}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Window ends at {formatTime(windowEnd)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Window Duration</p>
                  <p className="text-sm">10 minutes</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Button
          onClick={() => {
            setRegisteredOpCode(null);
            setAppointmentTime(null);
            setWindowEnd(null);
          }}
          className="w-full"
        >
          Register Another Appointment
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="patientName">Patient Name *</Label>
        <Input
          id="patientName"
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
          placeholder="Enter patient name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phoneNumber">Phone Number *</Label>
        <Input
          id="phoneNumber"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="Enter phone number"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="department">Department *</Label>
        <Select value={department} onValueChange={setDepartment} required>
          <SelectTrigger id="department">
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept.charAt(0).toUpperCase() + dept.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={registerAppointment.isPending}
      >
        {registerAppointment.isPending ? 'Registering...' : 'Register Appointment'}
      </Button>
    </form>
  );
}
