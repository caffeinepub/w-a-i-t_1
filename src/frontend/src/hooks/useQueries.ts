import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Appointment, Subscription } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useActivateSubscription() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (subscription: Subscription) => {
      if (!actor) throw new Error('Actor not available');
      await actor.activateSubscription(subscription);
      // Immediately refetch the profile after activation to ensure fresh data
      await queryClient.refetchQueries({ 
        queryKey: ['currentUserProfile'],
        type: 'active'
      });
    },
  });
}

export function useRegisterAppointment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ department, time }: { department: string; time: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerAppointment(department, time);
    },
    onSuccess: () => {
      // Invalidate all queries that start with 'appointments' to refresh all appointment lists
      queryClient.invalidateQueries({ 
        queryKey: ['appointments'],
        refetchType: 'active'
      });
      // Also invalidate expiring appointments
      queryClient.invalidateQueries({ 
        queryKey: ['expiringAppointments'],
        refetchType: 'active'
      });
    },
  });
}

export function useGetAppointmentsByStatus(status: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Appointment[]>({
    queryKey: ['appointments', status],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAppointmentsByStatus(status);
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
  });
}

export function useUpdateAppointmentStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ appointmentId, newStatus }: { appointmentId: bigint; newStatus: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateAppointmentStatus(appointmentId, newStatus);
    },
    onSuccess: () => {
      // Invalidate all queries that start with 'appointments' to refresh all appointment lists
      queryClient.invalidateQueries({ 
        queryKey: ['appointments'],
        refetchType: 'active'
      });
      // Also invalidate expiring appointments
      queryClient.invalidateQueries({ 
        queryKey: ['expiringAppointments'],
        refetchType: 'active'
      });
    },
  });
}

export function useGetExpiringAppointments(withinTime: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Appointment[]>({
    queryKey: ['expiringAppointments', withinTime.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getExpiringAppointments(withinTime);
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useGetAppointmentsByOPCode(opCode?: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Appointment[]>({
    queryKey: ['appointments', 'opCode', opCode?.toString()],
    queryFn: async () => {
      if (!actor || opCode === undefined) return [];
      return actor.getAppointmentsByOPCode(opCode);
    },
    enabled: !!actor && !actorFetching && opCode !== undefined,
    retry: false,
  });
}
