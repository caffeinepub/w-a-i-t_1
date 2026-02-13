import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Subscription {
    active: boolean;
    endDate: Time;
    plan: SubscriptionPlan;
    startDate: Time;
}
export type Time = bigint;
export interface Appointment {
    id: bigint;
    status: string;
    time: Time;
    windowStart: Time;
    windowEnd: Time;
    department: string;
}
export interface UserProfile {
    subscription?: Subscription;
    hospitalName: string;
}
export enum SubscriptionPlan {
    sixMonth = "sixMonth",
    monthly = "monthly",
    yearly = "yearly"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    activateSubscription(subscription: Subscription): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAppointments(user: Principal): Promise<Array<Appointment>>;
    getAppointmentsByOPCode(opCode: bigint): Promise<Array<Appointment>>;
    getAppointmentsByStatus(status: string): Promise<Array<Appointment>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getExpiringAppointments(withinTime: Time): Promise<Array<Appointment>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerAppointment(department: string, time: Time): Promise<bigint>;
    registerHospital(hospitalName: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateAppointmentStatus(appointmentId: bigint, newStatus: string): Promise<string>;
}
