export type AdminDateRange = {
  today: Date;
  tomorrow: Date;
  weekEnd: Date;
  monthStart: Date;
  nextMonthStart: Date;
};

export type AdminOverviewMetrics = {
  customerCount: number;
  activeSubscriptionCount: number;
  pendingReviewCount: number;
  deliveriesDueToday: number;
  collectedThisMonthKobo: number;
};

export type AdminOverviewStore = {
  loadOverview(range: AdminDateRange): Promise<AdminOverviewMetrics>;
};

function nigeriaDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  };
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function getAdminDateRange(now: Date): AdminDateRange {
  if (Number.isNaN(now.getTime())) {
    throw new Error("A valid date is required for the admin overview.");
  }

  const { year, month, day } = nigeriaDateParts(now);
  const today = new Date(Date.UTC(year, month - 1, day));
  const monthStart = new Date(Date.UTC(year, month - 1, 1) - 60 * 60 * 1000);
  const nextMonthStart = new Date(Date.UTC(year, month, 1) - 60 * 60 * 1000);

  return {
    today,
    tomorrow: addDays(today, 1),
    weekEnd: addDays(today, 7),
    monthStart,
    nextMonthStart,
  };
}

export async function getAdminOverview(
  store: AdminOverviewStore,
  now: Date = new Date(),
) {
  const range = getAdminDateRange(now);
  const metrics = await store.loadOverview(range);

  return { ...range, ...metrics };
}
