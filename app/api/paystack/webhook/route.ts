export async function POST() {
  return Response.json(
    { error: "Paystack payments are currently paused." },
    { status: 410 },
  );
}
