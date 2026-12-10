"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  beginCheckout,
  type CheckoutActionState,
} from "./actions";
import type { DeliveryAddressView } from "@/components/address-manager";
import { formatNaira, type PlanDuration } from "@/lib/plans";

const initialState: CheckoutActionState = {};
const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function CheckoutForm({
  addressList,
  amountKobo,
  duration,
  firstDateMin,
  firstDateMax,
  planId,
  planName,
  weeklyQuantity,
}: {
  addressList: DeliveryAddressView[];
  amountKobo: number;
  duration: PlanDuration;
  firstDateMin: string;
  firstDateMax: string;
  planId: string;
  planName: string;
  weeklyQuantity: number;
}) {
  const [state, formAction, pending] = useActionState(beginCheckout, initialState);

  return (
    <form action={formAction} className="checkout-form">
      <input name="planId" type="hidden" value={planId} />
      <input name="duration" type="hidden" value={duration} />

      <fieldset className="checkout-form__section">
        <legend>
          Choose {weeklyQuantity} delivery day{weeklyQuantity === 1 ? "" : "s"}
          <span aria-hidden="true" className="required-marker">*</span>
        </legend>
        <p>Select the days of the week you want each delivery.</p>
        <div className="checkout-weekdays">
          {weekdays.map((day, index) => (
            <label className="checkout-weekdays__day" key={day}>
              <input name="deliveryWeekdays" type="checkbox" value={index} />
              <span>{day}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="auth-form__field">
        <span>First delivery date<span aria-hidden="true" className="required-marker">*</span></span>
        <input
          className="auth-form__input"
          max={firstDateMax}
          min={firstDateMin}
          name="firstDeliveryDate"
          required
          type="date"
        />
        <span className="checkout-form__hint">
          Choose a date From the your selected days you selected above.
        </span>
      </label>

      <fieldset className="checkout-form__section">
        <legend>
          Delivery address
          <span aria-hidden="true" className="required-marker">*</span>
        </legend>
        <div className="checkout-addresses">
          {addressList.map((address) => (
            <label className="checkout-address" key={address.id}>
              <input
                defaultChecked={address.isDefault}
                name="addressId"
                required
                type="radio"
                value={address.id}
              />
              <span>
                <strong>{address.addressLine1}</strong>
                {address.addressLine2 && `, ${address.addressLine2}`}
                <br />
                {address.city}, {address.state}
                {address.landmark && <><br />Near {address.landmark}</>}
              </span>
            </label>
          ))}
        </div>
        <Link className="text-link" href="/account/profile">
          Manage delivery addresses
        </Link>
      </fieldset>

      {state.error && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {state.error}
        </p>
      )}

      <div className="checkout-form__summary">
        <span>{planName} · {duration === "monthly" ? "Calendar month" : "Academic session"}</span>
        <strong>{formatNaira(amountKobo)}</strong>
      </div>
      <button className="button button--orange checkout-form__submit" disabled={pending}>
        {pending ? "Connecting to Paystack…" : "Continue to secure payment"}
      </button>
    </form>
  );
}
