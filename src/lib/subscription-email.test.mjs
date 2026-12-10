import assert from "node:assert/strict";
import test from "node:test";
import {
  sendSubscriptionActivatedEmail,
  sendSubscriptionRequestReceivedEmail,
} from "./subscription-email.ts";

test("subscription request email confirms receipt and says the team will reply", async () => {
  let request;
  const fetcher = async (url, init) => {
    request = { url, init };
    return new Response(JSON.stringify({ id: "email-1" }), { status: 200 });
  };

  await sendSubscriptionRequestReceivedEmail(
    {
      name: "Ada Customer",
      email: "ada@example.com",
      planName: "2 Moi Moi weekly",
      reference: "FFE-123",
    },
    {
      apiKey: "test-key",
      from: "Food For Everyone <orders@example.com>",
      fetcher,
    },
  );

  assert.equal(request.url, "https://api.resend.com/emails");
  assert.equal(request.init.headers.Authorization, "Bearer test-key");
  const payload = JSON.parse(request.init.body);
  assert.deepEqual(payload.to, ["ada@example.com"]);
  assert.match(payload.subject, /subscription request/);
  assert.match(payload.text, /Hello Ada Customer/);
  assert.match(payload.text, /2 Moi Moi weekly/);
  assert.match(payload.text, /FFE-123/);
  assert.match(payload.text, /get back to you as quickly as possible/);
});

test("subscription request email reports provider failures", async () => {
  await assert.rejects(
    sendSubscriptionRequestReceivedEmail(
      {
        name: "Ada Customer",
        email: "ada@example.com",
        planName: "2 Moi Moi weekly",
        reference: "FFE-123",
      },
      {
        apiKey: "test-key",
        from: "Food For Everyone <orders@example.com>",
        fetcher: async () => new Response(null, { status: 503 }),
      },
    ),
    /status 503/,
  );
});

test("activation email confirms the plan and next delivery", async () => {
  let request;
  const fetcher = async (url, init) => {
    request = { url, init };
    return new Response(JSON.stringify({ id: "email-1" }), { status: 200 });
  };

  await sendSubscriptionActivatedEmail(
    {
      name: "Ada Customer",
      email: "ada@example.com",
      planName: "2 Moi Moi weekly",
      nextDeliveryDate: "2026-03-04",
    },
    {
      apiKey: "test-key",
      from: "Food For Everyone <orders@example.com>",
      fetcher,
    },
  );

  assert.equal(request.url, "https://api.resend.com/emails");
  assert.equal(request.init.headers.Authorization, "Bearer test-key");
  const payload = JSON.parse(request.init.body);
  assert.deepEqual(payload.to, ["ada@example.com"]);
  assert.match(payload.text, /Your subscription is active now/);
  assert.match(payload.text, /2 Moi Moi weekly/);
  assert.match(payload.text, /4 March 2026/);
});

test("activation email reports provider failures", async () => {
  await assert.rejects(
    sendSubscriptionActivatedEmail(
      {
        name: "Ada Customer",
        email: "ada@example.com",
        planName: "2 Moi Moi weekly",
        nextDeliveryDate: "2026-03-04",
      },
      {
        apiKey: "test-key",
        from: "Food For Everyone <orders@example.com>",
        fetcher: async () => new Response(null, { status: 503 }),
      },
    ),
    /status 503/,
  );
});
