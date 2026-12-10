"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { submitManualPayment, type CheckoutActionState } from "./actions";
import type { DeliveryAddressView } from "@/components/address-manager";
import { formatNaira, type PlanDuration } from "@/lib/plans";

const initialState: CheckoutActionState = {};
type CheckoutStep = "schedule" | "payment";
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
  paymentDetails,
}: {
  addressList: DeliveryAddressView[];
  amountKobo: number;
  duration: PlanDuration;
  firstDateMin: string;
  firstDateMax: string;
  planId: string;
  planName: string;
  weeklyQuantity: number;
  paymentDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
  } | null;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(submitManualPayment, initialState);
  const [step, setStep] = useState<CheckoutStep>("schedule");
  const [stepError, setStepError] = useState("");
  const paymentDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (state.whatsappUrl && paymentDialogRef.current?.open) {
      paymentDialogRef.current.close();
    }
  }, [state.whatsappUrl]);

  function advanceToPayment(event: FormEvent<HTMLFormElement>) {
    if (step !== "schedule") return;
    event.preventDefault();
    setStepError("");

    const formData = new FormData(event.currentTarget);
    const selectedWeekdays = formData.getAll("deliveryWeekdays");
    if (selectedWeekdays.length !== weeklyQuantity) {
      setStepError(`Choose exactly ${weeklyQuantity} delivery day${weeklyQuantity === 1 ? "" : "s"}.`);
      return;
    }
    if(state.whatsappUrl){
      
    }

    const firstDeliveryDate = formData.get("firstDeliveryDate");
    if (
      typeof firstDeliveryDate === "string" &&
      !selectedWeekdays.includes(
        String(new Date(`${firstDeliveryDate}T00:00:00.000Z`).getUTCDay()),
      )
    ) {
      setStepError("Choose a first delivery date on one of your selected days.");
      return;
    }

    if (!paymentDetails) {
      setStepError("Bank transfer is not configured yet. Please contact us for help.");
      return;
    }

    setStep("payment");
    paymentDialogRef.current?.showModal();
  }

  

  return (
    <>
    <form action={formAction} className="checkout-form" onSubmit={advanceToPayment}>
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

      {stepError && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {stepError}
        </p>
      )}

      <div className="checkout-form__summary">
        <span>{planName} · {duration === "monthly" ? "Calendar month" : "Academic session"}</span>
        <strong>{formatNaira(amountKobo)}</strong>
      </div>
      {!paymentDetails && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          Bank transfer is currently unavailable. Please contact us for help.
        </p>
      )}

      {paymentDetails && (
        <dialog
          aria-labelledby="manual-payment-details-title"
          className="manual-payment-dialog"
          onClose={() => setStep("schedule")}
          ref={paymentDialogRef}
        >
          <section aria-labelledby="manual-payment-details-title" className="manual-payment-details">
            <div>
              <p className="eyebrow">Bank transfer</p>
              <h2 id="manual-payment-details-title">Send payment to this account</h2>
              <p>Use your name and subscription reference as the transfer description if your bank allows it.</p>
            </div>
            <dl>
              <div><dt>Bank</dt><dd>{paymentDetails.bankName}</dd></div>
              <div><dt>Account name</dt><dd>{paymentDetails.accountName}</dd></div>
              <div><dt>Account number</dt><dd>{paymentDetails.accountNumber}</dd></div>
              <div><dt>Amount</dt><dd>{formatNaira(amountKobo)}</dd></div>
            </dl>
            <p className="manual-payment-details__note">
              After transferring, select “I have sent the money”. Your subscription remains pending until we verify the transfer. You’ll be taken to WhatsApp to share your receipt.
            </p>
            {state.error && (
              <p className="auth-form__message auth-form__message--error" role="alert">
                {state.error}
              </p>
            )}
            <div className="manual-payment-dialog__actions">
              <button
                className="button button--outline"
                disabled={pending}
                onClick={() => paymentDialogRef.current?.close()}
                type="button"
              >
                Back to delivery details
              </button>
              <button
                className="button button--orange"
                disabled={pending}
                type="submit"
              >
                {pending ? "Saving your request…" : "I have sent the money"}
              </button>
            </div>
          </section>
        </dialog>
      )}

      <div className="checkout-form__buttons">
        <button
          className="button button--orange checkout-form__submit"
          disabled={pending || !paymentDetails}
          type="submit"
        >
          Proceed to payment
        </button>
      </div>
    </form>
    {state.whatsappUrl && step !== "payment" && (
      <div className="manual-payment-modal">
        <section
          aria-labelledby="manual-payment-confirmation-title"
          aria-modal="true"
          className="manual-payment-modal__card"
          role="dialog"
        >
          <p className="eyebrow">Payment submitted</p>
          <h2 id="manual-payment-confirmation-title">Your subscription will be reviewed shortly</h2>
          <p>
            Your request {state.reference && <strong>({state.reference})</strong>} is saved as pending.{" "}
            Continue to WhatsApp in a new tab to attach your transfer receipt. This page will take you to your account.
          </p>
          {state.warning && (
            <p className="auth-form__message auth-form__message--error" role="alert">
              {state.warning}
            </p>
          )}
          <a
            className="button button--orange"
            href={state.whatsappUrl}
            rel="noopener noreferrer"
            target="_blank"
            onClick={() => {
              router.replace("/account");
            }}
          >
            Continue to WhatsApp
          </a>
        </section>
      </div>
    )}
    </>
  );
}
