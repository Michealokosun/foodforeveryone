export type DeliveryMarkResult =
  | "marked"
  | "already_delivered"
  | "not_scheduled"
  | "not_due"
  | "not_found";

export type DeliveryMarkStore = {
  markDelivered(
    deliveryId: string,
    today: Date,
  ): Promise<DeliveryMarkResult>;
};

export class AdminDeliveryError extends Error {
  readonly code:
    | "INVALID_DELIVERY"
    | "DELIVERY_NOT_FOUND"
    | "DELIVERY_NOT_SCHEDULED"
    | "DELIVERY_NOT_DUE";

  constructor(message: string, code: AdminDeliveryError["code"]) {
    super(message);
    this.name = "AdminDeliveryError";
    this.code = code;
  }
}

function nigeriaToday(now: Date) {
  if (Number.isNaN(now.getTime())) {
    throw new AdminDeliveryError("A valid date is required.", "INVALID_DELIVERY");
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return new Date(
    Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)),
  );
}

export async function markDeliveryDelivered(input: {
  deliveryId: string;
  store: DeliveryMarkStore;
  now?: Date;
}) {
  if (!input.deliveryId.trim()) {
    throw new AdminDeliveryError(
      "Choose a delivery to update.",
      "INVALID_DELIVERY",
    );
  }

  const result = await input.store.markDelivered(
    input.deliveryId,
    nigeriaToday(input.now ?? new Date()),
  );

  if (result === "not_found") {
    throw new AdminDeliveryError(
      "That delivery no longer exists.",
      "DELIVERY_NOT_FOUND",
    );
  }
  if (result === "not_scheduled") {
    throw new AdminDeliveryError(
      "Only scheduled deliveries can be marked delivered.",
      "DELIVERY_NOT_SCHEDULED",
    );
  }
  if (result === "not_due") {
    throw new AdminDeliveryError(
      "A future delivery cannot be marked delivered.",
      "DELIVERY_NOT_DUE",
    );
  }

  return { status: result };
}
