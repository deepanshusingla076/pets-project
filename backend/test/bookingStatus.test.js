import assert from "node:assert/strict";
import test from "node:test";
import Appointment from "../src/models/Appointment.js";
import { validateBookingTransition } from "../src/utils/bookingStatus.js";

test("vet requests start pending", () => {
  assert.equal(Appointment.schema.path("status").defaultValue, "PENDING");
});

test("only the assigned vet can approve a pending request", () => {
  assert.deepEqual(
    validateBookingTransition({
      requestedStatus: "APPROVED",
      currentStatus: "PENDING",
      isProvider: false,
      isOwner: true,
      providerRole: "vet",
    }),
    {
      statusCode: 403,
      message: "Only the assigned vet can approve a pending request",
    }
  );

  assert.equal(
    validateBookingTransition({
      requestedStatus: "APPROVED",
      currentStatus: "PENDING",
      isProvider: true,
      isOwner: false,
      providerRole: "vet",
    }),
    null
  );
});

test("owners can confirm only after vet approval", () => {
  assert.equal(
    validateBookingTransition({
      requestedStatus: "CONFIRMED",
      currentStatus: "PENDING",
      isProvider: false,
      isOwner: true,
      providerRole: "vet",
    }).statusCode,
    403
  );

  assert.equal(
    validateBookingTransition({
      requestedStatus: "CONFIRMED",
      currentStatus: "APPROVED",
      isProvider: false,
      isOwner: true,
      providerRole: "vet",
    }),
    null
  );
});

test("only the assigned vet can reject a pending request", () => {
  assert.equal(
    validateBookingTransition({
      requestedStatus: "REJECTED",
      currentStatus: "PENDING",
      isProvider: true,
      isOwner: false,
      providerRole: "vet",
    }),
    null
  );

  assert.equal(
    validateBookingTransition({
      requestedStatus: "REJECTED",
      currentStatus: "PENDING",
      isProvider: false,
      isOwner: true,
      providerRole: "vet",
    }).statusCode,
    403
  );
});

test("reserved appointment slots have a unique provider, date, and time", () => {
  const reservationIndex = Appointment.schema.indexes().find(([fields]) =>
    fields.provider === 1 && fields.date === 1 && fields.timeSlot === 1
  );

  assert.ok(reservationIndex);
  assert.equal(reservationIndex[1].unique, true);
  assert.deepEqual(reservationIndex[1].partialFilterExpression, { slotReserved: true });
});
