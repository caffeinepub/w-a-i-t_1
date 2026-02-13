import SubscriptionGate from '../../components/subscription/SubscriptionGate';
import SlotManagementTable from '../../components/slots/SlotManagementTable';

export default function SlotManagementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Slot Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage today's appointments and queue
        </p>
      </div>

      <SubscriptionGate>
        <SlotManagementTable />
      </SubscriptionGate>
    </div>
  );
}
