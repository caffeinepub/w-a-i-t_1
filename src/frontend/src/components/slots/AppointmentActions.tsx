import { useUpdateAppointmentStatus } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import type { Appointment } from '../../backend';

interface AppointmentActionsProps {
  appointment: Appointment;
}

export default function AppointmentActions({ appointment }: AppointmentActionsProps) {
  const updateStatus = useUpdateAppointmentStatus();

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      await updateStatus.mutateAsync({
        appointmentId: appointment.id,
        newStatus,
      });
      toast.success(`Appointment marked as ${newStatus}`);
    } catch (error) {
      console.error('Status update error:', error);
      toast.error('Failed to update status. Please try again.');
    }
  };

  const canMarkArrived = appointment.status === 'scheduled';
  const canMarkServed = appointment.status === 'arrived';
  const canExpire = appointment.status === 'scheduled' || appointment.status === 'arrived';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" disabled={updateStatus.isPending}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canMarkArrived && (
          <DropdownMenuItem 
            onClick={() => handleStatusUpdate('arrived')}
            disabled={updateStatus.isPending}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Mark Arrived
          </DropdownMenuItem>
        )}
        {canMarkServed && (
          <DropdownMenuItem 
            onClick={() => handleStatusUpdate('served')}
            disabled={updateStatus.isPending}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Mark Served
          </DropdownMenuItem>
        )}
        {canExpire && (
          <DropdownMenuItem 
            onClick={() => handleStatusUpdate('expired')}
            disabled={updateStatus.isPending}
          >
            <XCircle className="h-4 w-4 mr-2" />
            Mark Expired
          </DropdownMenuItem>
        )}
        {appointment.status === 'expired' && (
          <DropdownMenuItem 
            onClick={() => handleStatusUpdate('scheduled')}
            disabled={updateStatus.isPending}
          >
            <Clock className="h-4 w-4 mr-2" />
            Reallocate Slot
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
