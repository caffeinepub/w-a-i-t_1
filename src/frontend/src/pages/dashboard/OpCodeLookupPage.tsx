import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useGetAppointmentsByOPCode } from '@/hooks/useQueries';

export default function OpCodeLookupPage() {
  const [opCodeInput, setOpCodeInput] = useState('');
  const [submittedOpCode, setSubmittedOpCode] = useState<bigint | undefined>(undefined);

  const { data: appointments, isLoading, isError, error } = useGetAppointmentsByOPCode(submittedOpCode);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedOpCode = opCodeInput.trim();
    if (parsedOpCode) {
      try {
        const opCodeBigInt = BigInt(parsedOpCode);
        setSubmittedOpCode(opCodeBigInt);
      } catch (err) {
        console.error('Invalid OP code format:', err);
      }
    }
  };

  const formatTime = (time: bigint) => {
    const date = new Date(Number(time / BigInt(1_000_000)));
    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'served':
        return 'default';
      case 'scheduled':
        return 'secondary';
      case 'arrived':
        return 'outline';
      case 'expired':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">OP Code Lookup</h1>
        <p className="text-muted-foreground mt-1">
          Search for completed appointment details by OP code
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Appointment</CardTitle>
          <CardDescription>Enter OP code to view done (served) appointment details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1 space-y-2">
                <Label htmlFor="opCode">OP Code</Label>
                <Input
                  id="opCode"
                  type="number"
                  value={opCodeInput}
                  onChange={(e) => setOpCodeInput(e.target.value)}
                  placeholder="Enter OP code (e.g., 10001)"
                  required
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>

          {isError && (
            <Alert variant="destructive" className="mt-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error instanceof Error ? error.message : 'Failed to search for appointment. Please try again.'}
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !isError && submittedOpCode !== undefined && appointments && appointments.length === 0 && (
            <Alert className="mt-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No done appointments found for this OP code. Only appointments with status "served" are displayed.
              </AlertDescription>
            </Alert>
          )}

          {!isLoading && !isError && appointments && appointments.length > 0 && (
            <div className="mt-6 space-y-4">
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-4">Appointment Details</h3>
                {appointments.map((appointment, index) => (
                  <div key={index} className="mb-6 last:mb-0">
                    <div className="grid md:grid-cols-2 gap-4 p-4 border rounded-lg">
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-muted-foreground">OP Code</p>
                          <p className="text-lg font-semibold">{appointment.id.toString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Department</p>
                          <p className="capitalize">{appointment.department}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Status</p>
                          <Badge variant={getStatusVariant(appointment.status)} className="capitalize">
                            {appointment.status}
                          </Badge>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Appointment Time</p>
                          <p className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {formatTime(appointment.time)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
