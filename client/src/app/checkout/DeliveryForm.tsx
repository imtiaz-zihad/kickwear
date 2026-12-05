import { Banknote, MapPin } from "lucide-react";
import type { DeliveryArea } from "@/services/api";
import { Field, inputClass } from "./FormParts";
import {
  DELIVERY,
  money,
  normalizePhone,
  type CheckoutForm,
  type FormErrors,
} from "./lib";

export default function DeliveryForm({
  form,
  setForm,
  errors,
}: {
  form: CheckoutForm;
  setForm: (f: CheckoutForm) => void;
  errors: FormErrors;
}) {
  return (
    <div className="space-y-5 lg:col-span-3">
      <div className="space-y-5 rounded-2xl border border-border/60 bg-card p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-semibold">
          <MapPin className="h-5 w-5 text-primary" /> Delivery Info
        </h2>

        <Field id="name" label="Full name" error={errors.customerName}>
          <input
            id="name"
            autoComplete="name"
            placeholder="Your name"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            aria-invalid={Boolean(errors.customerName)}
            className={inputClass(Boolean(errors.customerName))}
          />
        </Field>

        <Field id="phone" label="Mobile number" error={errors.phone}>
          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: normalizePhone(e.target.value) })
            }
            aria-invalid={Boolean(errors.phone)}
            className={inputClass(Boolean(errors.phone))}
          />
        </Field>

        <Field id="address" label="Full address" error={errors.address}>
          <textarea
            id="address"
            rows={3}
            autoComplete="street-address"
            placeholder="House, road, area, thana, district"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            aria-invalid={Boolean(errors.address)}
            className={inputClass(Boolean(errors.address))}
          />
        </Field>

        {/* Delivery area */}
        <div>
          <span className="mb-1.5 block text-sm font-medium">Delivery area</span>
          <div
            role="radiogroup"
            aria-label="Delivery area"
            className="grid grid-cols-2 gap-3"
          >
            {(Object.keys(DELIVERY) as DeliveryArea[]).map((key) => {
              const active = form.deliveryArea === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setForm({ ...form, deliveryArea: key })}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/50"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {DELIVERY[key].label}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {DELIVERY[key].hint}
                  </span>
                  <span className="mt-1 block text-sm font-bold text-primary">
                    {money(DELIVERY[key].charge)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* COD */}
      <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4">
        <Banknote className="h-6 w-6 shrink-0 text-primary" />
        <div>
          <p className="font-semibold">Cash on Delivery</p>
          <p className="text-sm text-muted-foreground">
            Pay after receiving your order
          </p>
        </div>
      </div>
    </div>
  );
}