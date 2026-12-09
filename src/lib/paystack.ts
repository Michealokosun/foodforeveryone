import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const initializeResponseSchema = z.object({
  status: z.boolean(),
  message: z.string().optional(),
  data: z
    .object({
      authorization_url: z.string().url(),
      reference: z.string().min(1),
    })
    .optional(),
});

const verifyResponseSchema = z.object({
  status: z.boolean(),
  message: z.string().optional(),
  data: z
    .object({
      id: z.union([z.string(), z.number()]),
      reference: z.string().min(1),
      status: z.string(),
      amount: z.number().int().nonnegative(),
      currency: z.string(),
    })
    .optional(),
});

const webhookEventSchema = z.object({
  event: z.string(),
  data: z.object({ reference: z.string().min(1) }),
});

export type VerifiedPaystackTransaction = {
  id: string;
  reference: string;
  status: string;
  amount: number;
  currency: string;
};

type PaystackResponse<T> = {
  status: boolean;
  message?: string;
  data?: T;
};

export type PaystackGateway = {
  initializeTransaction(input: {
    email: string;
    amountKobo: number;
    reference: string;
    callbackUrl: string;
    subscriptionId: string;
  }): Promise<{ authorizationUrl: string; reference: string }>;
  verifyTransaction(reference: string): Promise<VerifiedPaystackTransaction>;
};

export class PaystackError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaystackError";
  }
}

export function verifyPaystackSignature(
  body: string,
  signature: string | null,
  secret: string,
) {
  if (!signature || !/^[\da-f]{128}$/i.test(signature) || !secret) {
    return false;
  }

  const expected = createHmac("sha512", secret).update(body).digest();
  const received = Buffer.from(signature, "hex");

  return received.length === expected.length && timingSafeEqual(received, expected);
}

export function createPaystackGateway(
  secret: string,
  fetcher: typeof fetch = fetch,
): PaystackGateway {
  if (!secret) {
    throw new PaystackError("PAYSTACK_SECRET_KEY is required for payments.");
  }

  async function request<T>(
    path: string,
    init: RequestInit,
    schema: z.ZodType<PaystackResponse<T>>,
  ): Promise<PaystackResponse<T>> {
    const response = await fetcher(`https://api.paystack.co${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
    });
    const body: unknown = await response.json();
    const parsed = schema.safeParse(body);

    if (!response.ok || !parsed.success || !parsed.data.status) {
      const message =
        parsed.success && parsed.data.message
          ? parsed.data.message
          : "Paystack could not complete the payment request.";
      throw new PaystackError(message);
    }

    return parsed.data;
  }

  return {
    async initializeTransaction(input) {
      const result = await request(
        "/transaction/initialize",
        {
          method: "POST",
          body: JSON.stringify({
            email: input.email,
            amount: input.amountKobo,
            reference: input.reference,
            callback_url: input.callbackUrl,
            currency: "NGN",
            metadata: { subscriptionId: input.subscriptionId },
          }),
        },
        initializeResponseSchema,
      );

      if (!result.data || result.data.reference !== input.reference) {
        throw new PaystackError("Paystack returned an unexpected payment reference.");
      }

      return {
        authorizationUrl: result.data.authorization_url,
        reference: result.data.reference,
      };
    },
    async verifyTransaction(reference) {
      const result = await request(
        `/transaction/verify/${encodeURIComponent(reference)}`,
        { method: "GET" },
        verifyResponseSchema,
      );

      if (!result.data || result.data.reference !== reference) {
        throw new PaystackError("Paystack returned an unexpected payment reference.");
      }

      return {
        id: String(result.data.id),
        reference: result.data.reference,
        status: result.data.status,
        amount: result.data.amount,
        currency: result.data.currency,
      };
    },
  };
}

export async function handlePaystackWebhook(
  request: Request,
  dependencies: {
    secret: string;
    verifyTransaction: (reference: string) => Promise<VerifiedPaystackTransaction>;
    confirmPayment: (
      reference: string,
      transaction: VerifiedPaystackTransaction,
    ) => Promise<unknown>;
  },
) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature, dependencies.secret)) {
    return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let eventData: unknown;
  try {
    eventData = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  const event = webhookEventSchema.safeParse(eventData);
  if (!event.success) {
    return Response.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  if (event.data.event !== "charge.success") {
    return Response.json({ received: true });
  }

  const reference = event.data.data.reference;
  const transaction = await dependencies.verifyTransaction(reference);
  await dependencies.confirmPayment(reference, transaction);

  return Response.json({ received: true });
}
