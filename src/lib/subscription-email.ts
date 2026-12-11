export async function sendSubscriptionRequestReceivedEmail(
  input: {
    name: string;
    email: string;
    planName: string;
    reference: string;
  },
  dependencies: {
    apiKey: string;
    from: string;
    fetcher?: typeof fetch;
  },
) {
  if (!dependencies.apiKey || !dependencies.from) {
    throw new Error("RESEND_API_KEY and AUTH_EMAIL_FROM are required for subscription request emails.");
  }

  const response = await (dependencies.fetcher ?? fetch)(
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${dependencies.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: dependencies.from,
        to: [input.email],
        subject: "We received your Food For Everyone subscription request",
        text: [
          `Hello ${input.name},`,
          "",
          `We received your subscription request for ${input.planName}.`,
          `Reference: ${input.reference}`,
          "",
          "Your request is pending review. Our team will check your payment and get back to you as quickly as possible.",
          "While you wait, please send your payment receipt to us on WhatsApp if you have not already.",
          "",
          "Thank you for choosing Food For Everyone.",
        ].join("\n"),
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Subscription request email delivery failed with status ${response.status}.`);
  }
}

export async function sendSubscriptionActivatedEmail(
  input: {
    name: string;
    email: string;
    planName: string;
    nextDeliveryDate: string;
  },
  dependencies: {
    apiKey: string;
    from: string;
    fetcher?: typeof fetch;
  },
) {
  if (!dependencies.apiKey || !dependencies.from) {
    throw new Error("RESEND_API_KEY and AUTH_EMAIL_FROM are required for activation emails.");
  }

  const nextDelivery = new Date(`${input.nextDeliveryDate}T00:00:00.000Z`);
  if (
    Number.isNaN(nextDelivery.getTime()) ||
    nextDelivery.toISOString().slice(0, 10) !== input.nextDeliveryDate
  ) {
    throw new Error("A valid next delivery date is required for the activation email.");
  }

  const formattedDate = new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(nextDelivery);
  const response = await (dependencies.fetcher ?? fetch)(
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${dependencies.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: dependencies.from,
        to: [input.email],
        subject: "Your Food For Everyone subscription is active",
        
        text: [
          `Hello ${input.name},`,
          "",
          "Your subscription is active now.",
          `Plan: ${input.planName}`,
          `Your next Moi Moi delivery is scheduled for ${formattedDate}.`,
          "",
          "Thank you for choosing Food For Everyone.",
        ].join("\n"),
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Activation email delivery failed with status ${response.status}.`);
  }
}
