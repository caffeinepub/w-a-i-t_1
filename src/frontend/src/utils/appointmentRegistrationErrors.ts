/**
 * Parses backend appointment registration error messages and returns user-friendly error text.
 * Handles errors related to booking hours, same-day requirements, and future-time validation.
 */
export function parseAppointmentRegistrationError(errorMessage: string): string {
  const lowerMessage = errorMessage.toLowerCase();

  // Check for booking hours violation (06:00-23:00 IST)
  if (
    lowerMessage.includes('between 06:00 and 23:00') ||
    lowerMessage.includes('06:00 am and 11:00 pm') ||
    lowerMessage.includes('booking hours') ||
    lowerMessage.includes('allowed hours')
  ) {
    return 'Appointments can only be booked from 06:00 AM to 11:00 PM IST. Please try again during these hours.';
  }

  // Check for same-day requirement violation
  if (
    lowerMessage.includes('same day') ||
    lowerMessage.includes('same-day') ||
    lowerMessage.includes('today only')
  ) {
    return 'Only same-day appointments are allowed. The appointment time must be on the same calendar day in IST.';
  }

  // Check for future-time requirement violation
  if (
    lowerMessage.includes('must be in the future') ||
    lowerMessage.includes('past time') ||
    lowerMessage.includes('already passed')
  ) {
    return 'Appointment time must be in the future. Please select a time that has not yet passed.';
  }

  // Check for slot capacity violation
  if (
    lowerMessage.includes('2 appointments') ||
    lowerMessage.includes('10-minute window') ||
    lowerMessage.includes('slot full')
  ) {
    return 'This time slot is full. Maximum 2 appointments are allowed per 10-minute window. Please try a different time.';
  }

  // Check for subscription requirement
  if (
    lowerMessage.includes('subscription') ||
    lowerMessage.includes('active subscription required')
  ) {
    return 'An active subscription is required to register appointments. Please activate your subscription.';
  }

  // Generic fallback for other errors
  if (lowerMessage.includes('invalid time')) {
    return 'The selected appointment time is not valid. Please ensure it is for today, from 06:00 AM to 11:00 PM IST, and in the future.';
  }

  // Return original message if no pattern matches
  return errorMessage || 'Failed to register appointment. Please try again.';
}
