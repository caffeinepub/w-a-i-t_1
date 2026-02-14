import { useState } from 'react';
import { useGetCallerUserProfile, useActivateSubscription } from '../../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import { SubscriptionPlan } from '../../backend';

const plans = [
  {
    id: SubscriptionPlan.monthly,
    name: 'Monthly Plan',
    price: '₹299',
    duration: 30,
    features: ['Real-time slot management', 'Patient flow analytics', 'Expiry monitoring', 'OP registration access'],
  },
  {
    id: SubscriptionPlan.sixMonth,
    name: '6-Month Plan',
    price: '₹1,500',
    duration: 180,
    features: ['All Monthly features', 'Priority support', 'Advanced analytics', 'Cost savings'],
  },
  {
    id: SubscriptionPlan.yearly,
    name: '1-Year Plan',
    price: '₹3,000',
    duration: 365,
    features: ['All 6-Month features', 'Maximum savings', 'Dedicated support', 'Custom reports'],
  },
];

export default function SubscriptionActivateDialog() {
  const [open, setOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<typeof plans[0] | null>(null);
  const { data: userProfile } = useGetCallerUserProfile();
  const activateSubscription = useActivateSubscription();

  const handleActivate = async () => {
    if (!selectedPlan) {
      toast.error('Please select a plan.');
      return;
    }

    if (!userProfile) {
      toast.error('Please set up your hospital profile before activating a subscription.');
      return;
    }

    const startDate = BigInt(Date.now() * 1_000_000);
    const endDate = BigInt((Date.now() + selectedPlan.duration * 24 * 60 * 60 * 1000) * 1_000_000);

    try {
      // The mutation now handles the refetch internally and waits for it
      await activateSubscription.mutateAsync({
        plan: selectedPlan.id,
        startDate,
        endDate,
        active: true,
      });
      
      toast.success(`${selectedPlan.name} activated successfully!`);
      setOpen(false);
      setSelectedPlan(null);
    } catch (error: any) {
      console.error('Subscription activation error:', error);
      const errorMessage = error?.message || 'Failed to activate subscription';
      
      // Parse backend error messages for user-friendly display
      if (errorMessage.includes('profile does not exist') || errorMessage.includes('User profile does not exist')) {
        toast.error('Please set up your hospital profile before activating a subscription.');
      } else if (errorMessage.includes('Unauthorized')) {
        toast.error('You must be logged in to activate a subscription.');
      } else {
        toast.error('Failed to activate subscription. Please try again.');
      }
      
      // Keep dialog open on error so user can retry
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="w-full md:w-auto">
          <CreditCard className="h-4 w-4 mr-2" />
          Activate Subscription
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Choose Your Subscription Plan</DialogTitle>
          <DialogDescription>
            Select a plan to unlock full access to W.A.I.T dashboard features
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`cursor-pointer transition-all ${
                selectedPlan?.id === plan.id
                  ? 'ring-2 ring-primary shadow-lg'
                  : 'hover:shadow-md'
              }`}
              onClick={() => setSelectedPlan(plan)}
            >
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>
                  <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground">/{plan.duration} days</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={activateSubscription.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleActivate}
            disabled={!selectedPlan || activateSubscription.isPending}
          >
            {activateSubscription.isPending ? 'Activating...' : 'Activate Plan'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
