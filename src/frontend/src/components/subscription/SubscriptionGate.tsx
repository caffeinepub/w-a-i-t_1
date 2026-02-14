import { type ReactNode } from 'react';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import SubscriptionActivateDialog from './SubscriptionActivateDialog';

interface SubscriptionGateProps {
  children: ReactNode;
}

export default function SubscriptionGate({ children }: SubscriptionGateProps) {
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();

  // Wait for profile to load before making decisions
  if (isLoading || !isFetched) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Loading subscription status...</div>
      </div>
    );
  }

  // Check if subscription exists, is active, and not expired
  // Use the latest data from the query to ensure we react to profile refreshes
  const subscription = userProfile?.subscription;
  const hasSubscription = subscription !== null && subscription !== undefined;
  const isActive = hasSubscription && subscription.active === true;
  const isNotExpired = hasSubscription && subscription.endDate > BigInt(Date.now() * 1_000_000);
  const isSubscriptionActive = hasSubscription && isActive && isNotExpired;

  if (!isSubscriptionActive) {
    return (
      <div className="space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Active Subscription Required</AlertTitle>
          <AlertDescription>
            You need an active subscription to access this feature. Please activate a subscription plan to continue.
          </AlertDescription>
        </Alert>
        <SubscriptionActivateDialog />
        <div className="opacity-50 pointer-events-none">
          {children}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
