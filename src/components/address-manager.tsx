"use client";

import { useActionState } from "react";
import {
  deleteAddress,
  saveAddress,
  type AddressActionState,
} from "../../app/account/actions";

export type DeliveryAddressView = {
  id: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string | null;
  landmark: string | null;
  isDefault: boolean;
};

const initialState: AddressActionState = {};

function AddressFields({ address }: { address?: DeliveryAddressView }) {
  return (
    <>
      {address && <input name="id" type="hidden" value={address.id} />}
      <label className="auth-form__field">
        <span>Address line 1<span aria-hidden="true" className="required-marker">*</span></span>
        <input
          className="auth-form__input"
          defaultValue={address?.addressLine1}
          maxLength={160}
          minLength={4}
          name="addressLine1"
          required
        />
      </label>
      <label className="auth-form__field">
        <span>Address line 2 (optional)</span>
        <input
          className="auth-form__input"
          defaultValue={address?.addressLine2 ?? ""}
          maxLength={160}
          name="addressLine2"
        />
      </label>
      <div className="address-form__row">
        <label className="auth-form__field">
          <span>City<span aria-hidden="true" className="required-marker">*</span></span>
          <input
            className="auth-form__input"
            defaultValue={address?.city}
            maxLength={80}
            minLength={2}
            name="city"
            required
          />
        </label>
        <label className="auth-form__field">
          <span>State<span aria-hidden="true" className="required-marker">*</span></span>
          <input
            className="auth-form__input"
            defaultValue={address?.state ?? "Edo"}
            maxLength={80}
            minLength={2}
            name="state"
            required
          />
        </label>
      </div>
      <label className="auth-form__field">
        <span>Postal code (optional)</span>
        <input
          className="auth-form__input"
          defaultValue={address?.postalCode ?? ""}
          maxLength={20}
          name="postalCode"
        />
      </label>
      <label className="auth-form__field">
        <span>Nearby landmark (optional)</span>
        <input
          className="auth-form__input"
          defaultValue={address?.landmark ?? ""}
          maxLength={160}
          name="landmark"
        />
      </label>
      <label className="address-form__default">
        <input
          defaultChecked={address?.isDefault ?? !address}
          name="isDefault"
          type="checkbox"
        />
        Make this my default delivery address
      </label>
    </>
  );
}

function AddressForm({ address }: { address?: DeliveryAddressView }) {
  const [state, formAction, pending] = useActionState(saveAddress, initialState);

  return (
    <form action={formAction} className="address-form">
      <AddressFields address={address} />
      {state.error && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="auth-form__message" role="status">
          {state.success}
        </p>
      )}
      <button className="button button--orange" disabled={pending} type="submit">
        {pending ? "Saving…" : address ? "Save address" : "Add address"}
      </button>
    </form>
  );
}

function RemoveAddressButton({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState(deleteAddress, initialState);

  return (
    <form action={formAction} className="address-remove">
      <input name="id" type="hidden" value={id} />
      {state.error && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="auth-form__message" role="status">
          {state.success}
        </p>
      )}
      <button className="text-link" disabled={pending} type="submit">
        {pending ? "Removing…" : "Remove address"}
      </button>
    </form>
  );
}

export function AddressManager({
  addresses,
}: {
  addresses: DeliveryAddressView[];
}) {
  return (
    <section aria-labelledby="delivery-addresses-heading" className="profile-section">
      <div className="profile-section__heading">
        <div>
          <p className="eyebrow">Where to bring your plan</p>
          <h2 id="delivery-addresses-heading">Delivery addresses</h2>
        </div>
      </div>

      {addresses.map((address) => (
        <article className="address-card" key={address.id}>
          <div className="address-card__heading">
            <h3>{address.addressLine1}, {address.city}</h3>
            {address.isDefault && <span className="address-card__default">Default</span>}
          </div>
          <AddressForm address={address} />
          <RemoveAddressButton id={address.id} />
        </article>
      ))}

      <article className="address-card address-card--new">
        <h3>Add a delivery address</h3>
        <AddressForm />
      </article>
    </section>
  );
}
