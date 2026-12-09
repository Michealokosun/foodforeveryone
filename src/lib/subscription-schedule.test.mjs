import assert from "node:assert/strict";
import test from "node:test";
import { createDeliverySchedule } from "./subscription-schedule.ts";

test("monthly schedule contains the purchased quantity on selected weekdays", () => {
  const schedule = createDeliverySchedule({
    paymentConfirmedAt: new Date("2026-03-01T12:00:00.000Z"),
    requestedFirstDeliveryDate: "2026-03-02",
    deliveryWeekdays: [1, 3],
    duration: "monthly",
    quantity: 8,
  });

  assert.deepEqual(schedule, {
    startDate: "2026-03-01",
    endDate: "2026-04-01",
    deliveryDates: [
      "2026-03-02",
      "2026-03-04",
      "2026-03-09",
      "2026-03-11",
      "2026-03-16",
      "2026-03-18",
      "2026-03-23",
      "2026-03-25",
    ],
  });
});

test("a first delivery date that passed during payment moves to the next selected day", () => {
  const schedule = createDeliverySchedule({
    paymentConfirmedAt: new Date("2026-06-10T12:00:00.000Z"),
    requestedFirstDeliveryDate: "2026-06-08",
    deliveryWeekdays: [1, 4],
    duration: "monthly",
    quantity: 8,
  });

  assert.equal(schedule.deliveryDates[0], "2026-06-11");
  assert.equal(schedule.deliveryDates.length, 8);
});

test("nine-month schedules include all purchased deliveries within the term", () => {
  const schedule = createDeliverySchedule({
    paymentConfirmedAt: new Date("2026-06-10T12:00:00.000Z"),
    requestedFirstDeliveryDate: "2026-06-12",
    deliveryWeekdays: [5],
    duration: "session",
    quantity: 36,
  });

  assert.equal(schedule.endDate, "2027-03-10");
  assert.equal(schedule.deliveryDates.length, 36);
  assert.equal(schedule.deliveryDates[35], "2027-02-12");
});
