import { Link } from '@tanstack/react-router';
import MetricCards from '../../components/overview/MetricCards';
import UpcomingAppointments from '../../components/overview/UpcomingAppointments';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserPlus, Calendar } from 'lucide-react';
import { BRANDING } from '../../config/branding';

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <img 
          src={BRANDING.logo.mark}
          alt={BRANDING.logo.alt}
          className="h-12 w-auto object-contain"
        />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-muted-foreground mt-1">
            Real-time view of today's operations
          </p>
        </div>
      </div>

      <MetricCards />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UpcomingAppointments />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/dashboard/op-registration">
                <Button className="w-full justify-start" variant="outline">
                  <UserPlus className="h-4 w-4 mr-2" />
                  New OP Registration
                </Button>
              </Link>
              <Link to="/dashboard/slot-management">
                <Button className="w-full justify-start" variant="outline">
                  <Calendar className="h-4 w-4 mr-2" />
                  Manage Slots
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
