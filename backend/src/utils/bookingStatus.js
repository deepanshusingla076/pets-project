const VALID_STATUSES = ["PENDING", "APPROVED", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"];

export function validateBookingTransition({
  requestedStatus,
  currentStatus,
  isProvider,
  isOwner,
  providerRole,
}) {
  if (!VALID_STATUSES.includes(requestedStatus)) {
    return { statusCode: 400, message: "Invalid status" };
  }

  if (!isProvider && !isOwner) {
    return { statusCode: 401, message: "Not authorized" };
  }

  if (requestedStatus === "PENDING") {
    return { statusCode: 400, message: "Bookings cannot be moved back to pending" };
  }

  if (
    requestedStatus === "APPROVED" &&
    (!isProvider || providerRole !== "vet" || currentStatus !== "PENDING")
  ) {
    return { statusCode: 403, message: "Only the assigned vet can approve a pending request" };
  }

  if (
    requestedStatus === "REJECTED" &&
    (!isProvider || providerRole !== "vet" || currentStatus !== "PENDING")
  ) {
    return { statusCode: 403, message: "Only the assigned vet can reject a pending request" };
  }

  if (requestedStatus === "CONFIRMED" && (!isOwner || currentStatus !== "APPROVED")) {
    return { statusCode: 403, message: "Only the owner can confirm an approved booking after payment" };
  }

  if (requestedStatus === "COMPLETED" && (!isProvider || currentStatus !== "CONFIRMED")) {
    return { statusCode: 403, message: "Only the assigned provider can complete a confirmed booking" };
  }

  if (
    requestedStatus === "CANCELLED" &&
    !["PENDING", "APPROVED", "CONFIRMED"].includes(currentStatus)
  ) {
    return { statusCode: 400, message: "This booking can no longer be cancelled" };
  }

  return null;
}
