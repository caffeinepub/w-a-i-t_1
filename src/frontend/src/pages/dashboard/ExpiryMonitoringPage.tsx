import ExpiryMonitoringList from '../../components/expiry/ExpiryMonitoringList';

export default function ExpiryMonitoringPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Expiry Monitoring</h1>
        <p className="text-muted-foreground mt-1">
          Track appointments nearing expiry and recently expired
        </p>
      </div>

      <ExpiryMonitoringList />
    </div>
  );
}
