import Text "mo:core/Text";
import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Iter "mo:core/Iter";

import Nat "mo:core/Nat";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type Department = {
    #general;
    #pediatrics;
    #gynecology;
    #orthopedics;
  };

  module Department {
    public func toText(dep : Department) : Text {
      switch (dep) {
        case (#general) { "general" };
        case (#pediatrics) { "pediatrics" };
        case (#gynecology) { "gynecology" };
        case (#orthopedics) { "orthopedics" };
      };
    };

    public func compare(a : Department, b : Department) : Order.Order {
      switch (a, b) {
        case (#general, #general) { #equal };
        case (#general, _) { #less };
        case (#pediatrics, #general) { #greater };
        case (#pediatrics, #pediatrics) { #equal };
        case (#pediatrics, _) { #less };
        case (#gynecology, #orthopedics) { #less };
        case (#gynecology, #gynecology) { #equal };
        case (#orthopedics, #orthopedics) { #equal };
        case (#orthopedics, _) { #greater };
        case (_) { #less };
      };
    };
  };

  let OPRegistration = Map.empty<Department, Nat>();

  let departments = [
    #general,
    #pediatrics,
    #gynecology,
    #orthopedics,
  ];

  public type Appointment = {
    id : Nat;
    department : Text;
    time : Time.Time;
    status : Text;
    windowStart : Time.Time;
    windowEnd : Time.Time;
  };

  public type SubscriptionPlan = {
    #monthly;
    #sixMonth;
    #yearly;
  };

  public type Subscription = {
    plan : SubscriptionPlan;
    startDate : Time.Time;
    endDate : Time.Time;
    active : Bool;
  };

  public type UserProfile = {
    hospitalName : Text;
    subscription : ?Subscription;
  };

  let appointments = Map.empty<Principal, List.List<Appointment>>();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();

  let tenMinutesNanos = 10 * 60 * 1_000_000_000;
  let IST_OFFSET_NANOS : Time.Time = (5 * 3600 + 30 * 60) * 1_000_000_000;
  let NANOS_PER_DAY : Time.Time = 86400 * 1_000_000_000;
  let BOOKING_WINDOW_START_IST : Time.Time = (6 * 3600) * 1_000_000_000;
  let BOOKING_WINDOW_END_IST : Time.Time = (23 * 3600) * 1_000_000_000;

  func isWithinISTTimeWindow(time : Time.Time) : Bool {
    let nanosSinceEpoch = time + IST_OFFSET_NANOS;
    let timeOfDay = nanosSinceEpoch % NANOS_PER_DAY;
    timeOfDay >= BOOKING_WINDOW_START_IST and timeOfDay <= BOOKING_WINDOW_END_IST
  };

  func isSelectableTime(time : Time.Time) : Bool {
    let now = Time.now();

    // Check if appointment is today, in the future and within the IST window
    let isSameDay = time > now and (time - now) < NANOS_PER_DAY;
    isSameDay and isWithinISTTimeWindow(time)
  };

  func getWindowStart(time : Time.Time) : Time.Time {
    let nanosSinceEpoch = time + IST_OFFSET_NANOS;
    let timeOfDay = nanosSinceEpoch % NANOS_PER_DAY;
    let remainder = timeOfDay % tenMinutesNanos;
    time - remainder;
  };

  func isSubscriptionActive(subscription : ?Subscription) : Bool {
    switch (subscription) {
      case (null) { false };
      case (?sub) {
        sub.active and Time.now() <= sub.endDate
      };
    };
  };

  func hasActiveSubscription(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        isSubscriptionActive(profile.subscription);
      };
    };
  };

  func findDepartmentAndIncrementCounter(depText : Text) : Nat {
    var result = 0;
    for (dept in departments.values()) {
      if (Department.toText(dept) == depText) {
        let currentCount = switch (OPRegistration.get(dept)) {
          case (null) { 0 };
          case (?count) { count };
        };
        let newCount = currentCount + 1;
        OPRegistration.add(dept, newCount);
        result := newCount;
      };
    };
    result;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    let existingProfile = userProfiles.get(caller);
    let preservedSubscription = switch (existingProfile) {
      case (null) { null };
      case (?existing) { existing.subscription };
    };

    let secureProfile : UserProfile = {
      hospitalName = profile.hospitalName;
      subscription = preservedSubscription;
    };

    userProfiles.add(caller, secureProfile);
  };

  public shared ({ caller }) func registerHospital(hospitalName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register hospitals");
    };
    let profile : UserProfile = {
      hospitalName;
      subscription = null;
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func registerAppointment(department : Text, time : Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register appointments");
    };
    if (not hasActiveSubscription(caller)) {
      Runtime.trap("Unauthorized: Active subscription required to register appointments");
    };

    if (not isSelectableTime(time)) {
      Runtime.trap(
        "Invalid time: Appointments must be for the same day in IST, between 06:00 AM and 11:00 PM IST, and must be in the future. Please ensure your time is within range."
      );
    };

    let windowStart = getWindowStart(time);
    let windowEnd = windowStart + tenMinutesNanos;

    let overlappingAppointments = appointments.values().flatMap(
      func(appointmentList) {
        appointmentList.values().filter(
          func(appt) {
            appt.time > Time.now() and appt.time < windowEnd + tenMinutesNanos and appt.windowStart == windowStart
          }
        );
      }
    ).toArray();

    if (overlappingAppointments.size() >= 2) {
      Runtime.trap("Cannot register more than 2 appointments within a 10-minute window");
    };

    let opCode = findDepartmentAndIncrementCounter(department);
    let appointment = {
      id = opCode;
      department;
      time;
      status = "scheduled";
      windowStart;
      windowEnd;
    };

    let existingAppointments = switch (appointments.get(caller)) {
      case (null) { List.empty<Appointment>() };
      case (?appointmentList) { appointmentList };
    };
    existingAppointments.add(appointment);
    appointments.add(caller, existingAppointments);
    opCode;
  };

  public shared ({ caller }) func updateAppointmentStatus(appointmentId : Nat, newStatus : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update appointment status");
    };

    if (not AccessControl.isAdmin(accessControlState, caller)) {
      let userAppointments = switch (appointments.get(caller)) {
        case (null) { Runtime.trap("No appointments found for user") };
        case (?userAppointments) { userAppointments };
      };

      let isFound = userAppointments.any(func(appt) { appointmentId == appt.id });
      if (not isFound) {
        Runtime.trap("Could not find appointment with id " # appointmentId.toText());
      };

      let updatedAppointments = userAppointments.map<Appointment, Appointment>(
        func(appt) {
          if (appointmentId == appt.id) {
            {
              id = appointmentId;
              department = appt.department;
              time = appt.time;
              status = newStatus;
              windowStart = appt.windowStart;
              windowEnd = appt.windowEnd;
            };
          } else {
            appt;
          };
        }
      );
      appointments.add(caller, updatedAppointments);
    } else {
      let matchingUser = appointments.entries().find(
        func((_, appointmentList)) {
          appointmentList.any(func(appt) { appointmentId == appt.id });
        }
      );

      let principal = switch (matchingUser) {
        case (null) { Runtime.trap("Appointment does not exist") };
        case (?entry) { entry.0 };
      };

      let updatedAppointments = switch (appointments.get(principal)) {
        case (null) {
          Runtime.trap("Could not retrieve appointment for update");
        };
        case (?appts) {
          appts.map<Appointment, Appointment>(
            func(appt) {
              if (appointmentId == appt.id) {
                {
                  id = appointmentId;
                  department = appt.department;
                  time = appt.time;
                  status = newStatus;
                  windowStart = appt.windowStart;
                  windowEnd = appt.windowEnd;
                };
              } else {
                appt;
              };
            }
          );
        };
      };
      appointments.add(principal, updatedAppointments);
    };
    "Status updated successfully";
  };

  func finishExpiredAppointments() {
    let allEntries = appointments.entries().toArray();
    for ((principal, appointList) in allEntries.values()) {
      let updatedList = appointList.map<Appointment, Appointment>(
        func(appointment) {
          if (appointment.status == "scheduled" and Time.now() > appointment.windowEnd) {
            {
              id = appointment.id;
              department = appointment.department;
              time = appointment.time;
              status = "expired";
              windowStart = appointment.windowStart;
              windowEnd = appointment.windowEnd;
            };
          } else {
            appointment;
          };
        }
      );
      appointments.add(principal, updatedList);
    };
  };

  public query ({ caller }) func getAppointments(user : Principal) : async [Appointment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view appointments");
    };

    if (user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own appointments");
    };

    switch (appointments.get(user)) {
      case (null) { [] };
      case (?appointmentList) { appointmentList.toArray() };
    };
  };

  public query ({ caller }) func getAppointmentsByStatus(status : Text) : async [Appointment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view appointments");
    };
    if (not hasActiveSubscription(caller)) {
      Runtime.trap("Unauthorized: Active subscription required to view appointments");
    };

    if (AccessControl.isAdmin(accessControlState, caller)) {
      appointments.values().flatMap<List.List<Appointment>, Appointment>(
        func(userAppointments) {
          userAppointments.values().filter(
            func(appointment) { appointment.status == status }
          );
        }
      ).toArray();
    } else {
      switch (appointments.get(caller)) {
        case (null) { [] };
        case (?appointmentList) {
          appointmentList.values().filter(
            func(appointment) { appointment.status == status }
          ).toArray();
        };
      };
    };
  };

  public shared ({ caller }) func getExpiringAppointments(withinTime : Time.Time) : async [Appointment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view expiring appointments");
    };
    if (not hasActiveSubscription(caller)) {
      Runtime.trap("Unauthorized: Active subscription required to view appointments");
    };

    finishExpiredAppointments();

    let upcomingWindows = appointments.values().flatMap(
      func(userAppointments) {
        userAppointments.values().filter(
          func(appointment) {
            appointment.status == "scheduled" and (appointment.windowEnd - Time.now()) <= withinTime and (appointment.windowEnd - Time.now()) > 0
          }
        );
      }
    ).toArray();

    upcomingWindows;
  };

  public query ({ caller }) func getAppointmentsByOPCode(opCode : Nat) : async [Appointment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view appointments");
    };

    if (AccessControl.isAdmin(accessControlState, caller)) {
      appointments.values().flatMap<List.List<Appointment>, Appointment>(
        func(userAppointments) {
          userAppointments.values().filter(
            func(appointment) {
              appointment.id == opCode and appointment.status == "served"
            }
          );
        }
      ).toArray();
    } else {
      if (not hasActiveSubscription(caller)) {
        Runtime.trap("Unauthorized: Active subscription required to view appointments");
      };
      switch (appointments.get(caller)) {
        case (null) { [] };
        case (?appointmentList) {
          appointmentList.values().filter(
            func(appointment) {
              appointment.id == opCode and appointment.status == "served"
            }
          ).toArray();
        };
      };
    };
  };

  public shared ({ caller }) func activateSubscription(subscription : Subscription) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can activate subscriptions");
    };

    let userProfile = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile does not exist") };
      case (?profile) { profile };
    };

    let updatedProfile : UserProfile = {
      hospitalName = userProfile.hospitalName;
      subscription = ?subscription;
    };
    userProfiles.add(caller, updatedProfile);
  };
};
