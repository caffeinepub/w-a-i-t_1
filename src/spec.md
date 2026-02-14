# Specification

## Summary
**Goal:** Allow appointment booking at any time within the continuous daily window of 06:00 AM to 11:00 PM IST (inclusive), and clearly communicate this range in user-facing and backend validation messages.

**Planned changes:**
- Fix backend appointment time validation to correctly compute IST time-of-day and accept any future, same-day IST timestamp within 06:00–23:00 (inclusive), rejecting times outside the window.
- Update backend invalid-time trap message to English and to describe the rule as “06:00 AM to 11:00 PM IST”, while still stating same-day-in-IST and must-be-in-the-future requirements.
- Update frontend booking-hours wording anywhere shown to users (e.g., OP Registration booking rules and booking-hours violation toast) to use “06:00 AM to 11:00 PM IST” (continuous range).

**User-visible outcome:** Users can successfully register appointments at any valid time between 06:00 AM and 11:00 PM IST (inclusive), and the UI/error messages clearly state the booking window as a continuous range.
