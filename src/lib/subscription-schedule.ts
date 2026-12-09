export type SubscriptionDuration = "monthly" | "session";

export type DeliverySchedule = {
  startDate: string;
  endDate: string;
  deliveryDates: string[];
};

type CreateDeliveryScheduleInput = {
  paymentConfirmedAt: Date;
  requestedFirstDeliveryDate: string;
  deliveryWeekdays: number[];
  duration: SubscriptionDuration;
  quantity: number;
};

export class DeliveryScheduleError extends Error {
  readonly code:
    | "INVALID_INPUT"
    | "FIRST_DELIVERY_NOT_SELECTED"
    | "FIRST_DELIVERY_OUTSIDE_TERM"
    | "INSUFFICIENT_DELIVERY_WINDOW";

  constructor(
    message: string,
    code: DeliveryScheduleError["code"],
  ) {
    super(message);
    this.name = "DeliveryScheduleError";
    this.code = code;
  }
}

function dateKeyInNigeria(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${values.year}-${values.month}-${values.day}`;
}

function parseDateKey(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new DeliveryScheduleError("Use a valid delivery date.", "INVALID_INPUT");
  }

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new DeliveryScheduleError("Use a valid delivery date.", "INVALID_INPUT");
  }

  return date;
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addCalendarMonths(date: Date, months: number) {
  const monthStart = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1),
  );
  const lastDayOfMonth = new Date(
    Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0),
  ).getUTCDate();
  monthStart.setUTCDate(Math.min(date.getUTCDate(), lastDayOfMonth));

  return monthStart;
}

function nextSelectedWeekday(startDate: Date, weekdays: Set<number>) {
  const candidate = new Date(startDate);
  candidate.setUTCDate(candidate.getUTCDate() + 1);

  while (!weekdays.has(candidate.getUTCDay())) {
    candidate.setUTCDate(candidate.getUTCDate() + 1);
  }

  return candidate;
}

export function createDeliverySchedule({
  paymentConfirmedAt,
  requestedFirstDeliveryDate,
  deliveryWeekdays,
  duration,
  quantity,
}: CreateDeliveryScheduleInput): DeliverySchedule {
  if (
    Number.isNaN(paymentConfirmedAt.getTime()) ||
    !Number.isInteger(quantity) ||
    quantity <= 0 ||
    deliveryWeekdays.length === 0 ||
    deliveryWeekdays.some((weekday) => !Number.isInteger(weekday) || weekday < 0 || weekday > 6) ||
    new Set(deliveryWeekdays).size !== deliveryWeekdays.length ||
    (duration !== "monthly" && duration !== "session")
  ) {
    throw new DeliveryScheduleError("The delivery schedule is invalid.", "INVALID_INPUT");
  }

  const startDate = parseDateKey(dateKeyInNigeria(paymentConfirmedAt));
  const endDate = addCalendarMonths(startDate, duration === "monthly" ? 1 : 9);
  const requestedDate = parseDateKey(requestedFirstDeliveryDate);
  const weekdaySet = new Set(deliveryWeekdays);
  const firstDeliveryDate =
    requestedDate <= startDate
      ? nextSelectedWeekday(startDate, weekdaySet)
      : requestedDate;

  if (requestedDate > endDate) {
    throw new DeliveryScheduleError(
      "Choose a first delivery date within your subscription term.",
      "FIRST_DELIVERY_OUTSIDE_TERM",
    );
  }

  if (requestedDate > startDate && !weekdaySet.has(requestedDate.getUTCDay())) {
    throw new DeliveryScheduleError(
      "Choose a first delivery date that matches one of your delivery days.",
      "FIRST_DELIVERY_NOT_SELECTED",
    );
  }

  const deliveryDates: string[] = [];
  const candidate = new Date(firstDeliveryDate);

  while (candidate <= endDate && deliveryDates.length < quantity) {
    if (weekdaySet.has(candidate.getUTCDay())) {
      deliveryDates.push(dateKey(candidate));
    }

    candidate.setUTCDate(candidate.getUTCDate() + 1);
  }

  if (deliveryDates.length !== quantity) {
    throw new DeliveryScheduleError(
      "There isn’t enough time in this subscription term for the selected first delivery date.",
      "INSUFFICIENT_DELIVERY_WINDOW",
    );
  }

  return {
    startDate: dateKey(startDate),
    endDate: dateKey(endDate),
    deliveryDates,
  };
}
