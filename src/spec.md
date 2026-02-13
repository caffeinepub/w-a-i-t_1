# Specification

## Summary
**Goal:** Enforce strict OP appointment slot rules across backend and UI (same-day only, 06:00–23:00, 10-minute slots, capacity limit per slot) and update expiry behavior to auto-expire after the 10-minute window with no grace period.

**Planned changes:**
- Backend: enforce same-day-only bookings, allowed hours (06:00 inclusive to 23:00 exclusive), 10-minute-aligned appointment times, and reject registrations when 2 appointments already exist in the same 10-minute window.
- Backend: remove any 5-minute grace-period logic and automatically transition `scheduled` appointments to `expired` when `now >= appointment.time + 10 minutes` (unless status already changed).
- Backend: update `getExpiringAppointments(withinTime)` to return only `scheduled` appointments whose window end (`appointment.time + 10 minutes`) falls within `withinTime`, consistent with auto-expiry.
- Frontend (OP registration): update UI copy and client-side validation to reflect same-day booking, 06:00–23:00 hours, 10-minute slots, and remove any mention of a 5-minute grace period; align computed registration times to backend slot alignment rules.
- Frontend (expiry monitoring): remove 5-minute grace-period countdown/text and drive “Expiring Soon” based on the 10-minute window end using the backend expiring-appointments query.

**User-visible outcome:** Users can only register OP appointments for the current day in 10-minute slots between 06:00 and 23:00 (with at most two registrations per slot), and the UI no longer references a 5-minute grace period; scheduled appointments automatically expire after their 10-minute window and “Expiring Soon” reflects the new model.
