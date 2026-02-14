# Specification

## Summary
**Goal:** Fix subscription activation so authenticated users can activate their own plan successfully, and ensure the UI updates immediately after activation.

**Planned changes:**
- Update backend `activateSubscription(subscription : Subscription)` authorization to allow non-admin authenticated users to activate subscriptions for their own profile.
- Keep the requirement that the caller must have an existing user profile; return a clear error when no profile exists.
- Update the subscription activation UI to refresh the current user profile state after activation and remove the subscription gate without a manual page refresh.
- Show English, user-actionable errors for missing profile and generic failures while keeping the activation flow retryable.

**User-visible outcome:** Users can select a plan and activate it successfully; on success they immediately see gated content unlock, and on failure they receive clear English guidance (including prompting profile setup when required).
