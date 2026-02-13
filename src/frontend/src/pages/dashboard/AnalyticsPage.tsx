import AnalyticsCharts from '../../components/analytics/AnalyticsCharts';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Patient flow insights and performance metrics
        </p>
      </div>

      <AnalyticsCharts />
    </div>
  );
}
