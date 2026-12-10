"use client";

import { useActionState } from "react";
import {
  activateManualSubscription,
  type AdminApprovalState,
} from "./actions";

const initialState: AdminApprovalState = {};

export function ApprovalForm({ reference }: { reference: string }) {
  const [state, formAction, pending] = useActionState(
    activateManualSubscription,
    initialState,
  );

  return (
    <div className="admin-approval">
      <form action={formAction}>
        <input name="reference" type="hidden" value={reference} />
        <button className="button button--orange" disabled={pending} type="submit">
          {pending ? "Activating…" : "Confirm payment & activate"}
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
      {state.warning && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {state.warning}
        </p>
      )}
    </div>
  );
}
