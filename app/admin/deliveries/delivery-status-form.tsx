"use client";

import { useActionState } from "react";
import {
  markDeliveryAsDelivered,
  type DeliveryActionState,
} from "./actions";

const initialState: DeliveryActionState = {};

export function DeliveryStatusForm({ deliveryId }: { deliveryId: string }) {
  const [state, formAction, pending] = useActionState(
    markDeliveryAsDelivered,
    initialState,
  );

  return (
    <div className="admin-approval">
      <form action={formAction}>
        <input name="deliveryId" type="hidden" value={deliveryId} />
        <button className="button button--orange" disabled={pending} type="submit">
          {pending ? "Updating…" : "Mark delivered"}
        </button>
      </form>
      {state.error && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="auth-form__message" role="status">{state.success}</p>
      )}
    </div>
  );
}
