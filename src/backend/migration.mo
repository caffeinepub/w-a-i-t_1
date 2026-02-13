import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";

module {
  type Department = {
    #general;
    #pediatrics;
    #gynecology;
    #orthopedics;
  };

  type OldAppointment = {
    id : Nat;
    department : Text;
    time : Time.Time;
    status : Text;
  };

  type NewAppointment = {
    id : Nat;
    department : Text;
    time : Time.Time;
    status : Text;
    windowStart : Time.Time;
    windowEnd : Time.Time;
  };

  type SubscriptionPlan = {
    #monthly;
    #sixMonth;
    #yearly;
  };

  type Subscription = {
    plan : SubscriptionPlan;
    startDate : Time.Time;
    endDate : Time.Time;
    active : Bool;
  };

  type UserProfile = {
    hospitalName : Text;
    subscription : ?Subscription;
  };

  type OldActor = {
    OPRegistration : Map.Map<Department, Nat>;
    appointments : Map.Map<Principal, List.List<OldAppointment>>;
    accessControlState : AccessControl.AccessControlState;
    departments : [Department];
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  type NewActor = {
    OPRegistration : Map.Map<Department, Nat>;
    appointments : Map.Map<Principal, List.List<NewAppointment>>;
    accessControlState : AccessControl.AccessControlState;
    departments : [Department];
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  public func run(old : OldActor) : NewActor {
    let tenMinutesNanos = 10 * 60 * 1_000_000_000;

    let newAppointments = old.appointments.map<Principal, List.List<OldAppointment>, List.List<NewAppointment>>(
      func(_p, oldList) {
        oldList.map<OldAppointment, NewAppointment>(
          func(oldAppointment) {
            let timeOfDayNanos = (oldAppointment.time % 86400000000000) + 19800000000;
            let remainder = timeOfDayNanos % tenMinutesNanos;
            let windowStart = oldAppointment.time - remainder;
            let windowEnd = windowStart + tenMinutesNanos;
            {
              oldAppointment with
              windowStart;
              windowEnd;
            };
          }
        );
      }
    );
    { old with appointments = newAppointments };
  };
};
