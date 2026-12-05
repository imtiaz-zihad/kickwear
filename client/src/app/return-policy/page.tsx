// src/app/return-policy/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, RotateCcw } from "lucide-react";

const WHATSAPP_NUMBER = "8801894302115";
const PHONE_DISPLAY = "01894302115";

// ✏️ Edit the rules here — the page updates itself.
const RETURN_DAYS = 3; // days after delivery to ask for a return / exchange
const DELIVERY_DHAKA = 70; // ৳ per trip, inside Dhaka
const DELIVERY_OUTSIDE = 130; // ৳ per trip, outside Dhaka
const LAST_UPDATED = "December 2026";

type Section = {
  title: string;
  intro?: string;
  items: string[];
  note?: string;
};

const SECTIONS: Section[] = [
  {
    title: "Check your parcel in front of the delivery rider",
    items: [
      "Please open and check your parcel while the delivery rider is still there.",
      "Check the jersey, the size, and the name and number print (if you ordered one).",
      "If the jersey is wrong, damaged or the wrong size, you can return it to the rider right away. In that case, you only pay the delivery charge.",
      `If you find a problem after the rider has left, contact us within ${RETURN_DAYS} days (see below).`,
    ],
  },
  {
    title: `Size exchange (${RETURN_DAYS} days)`,
    intro: `You can exchange a jersey for a different size within ${RETURN_DAYS} days of receiving it, if:`,
    items: [
      "the jersey is unworn, unwashed and in the same condition you received it;",
      "all tags and the original packet are still there;",
      "the size you want is in stock.",
    ],
    note: `If you chose the wrong size yourself, you pay the delivery charge both ways (৳${DELIVERY_DHAKA} inside Dhaka, ৳${DELIVERY_OUTSIDE} outside Dhaka for each trip). Please check our size chart before ordering. If you are unsure, message us on WhatsApp and we will help you choose.`,
  },
  {
    title: "Wrong, damaged or faulty product",
    intro:
      "If we sent you the wrong jersey, the wrong size, or a damaged or faulty jersey:",
    items: [
      `contact us within ${RETURN_DAYS} days of delivery, with clear photos of the problem and your order number;`,
      "we will replace it for free, or give you a full refund if we cannot replace it;",
      "we pay all delivery charges in this case.",
    ],
    note: "For damage claims, we strongly recommend recording a short video while opening the parcel. It helps us solve your problem much faster.",
  },
  {
    title: "Customized jerseys (name & number)",
    intro:
      "Jerseys with a printed name and number, or with a patch, are made specially for you. They cannot be exchanged or refunded, unless:",
    items: [
      "we printed the wrong name or number, or",
      "the print is damaged or faulty.",
    ],
    note: "Please double-check the spelling of your name and number before you place the order.",
  },
  {
    title: "What cannot be exchanged or returned",
    items: [
      "Jerseys that have been worn, washed, ironed or changed in any way.",
      "Jerseys without tags or the original packet.",
      "Customized jerseys (except in the cases above).",
      `Requests made more than ${RETURN_DAYS} days after delivery.`,
      "Change of mind: we do not give refunds just because you no longer want the jersey.",
      "Pre-order jerseys cancelled after we have already placed the order with our supplier.",
    ],
  },
  {
    title: "How to request an exchange or return",
    items: [
      `Message us on WhatsApp at ${PHONE_DISPLAY} with your order number (for example KW10100) and a photo of the jersey.`,
      "Our team will check your request and reply within 24 hours.",
      "Once approved, send the jersey back to us by courier, or give it to the rider when we deliver the new one (inside Dhaka).",
      "We send the new jersey after we receive and check the returned one.",
    ],
  },
  {
    title: "Refunds",
    items: [
      "Approved refunds are sent within 3–7 working days after we receive the returned jersey.",
      "Because orders are paid by Cash on Delivery, we send refunds by bKash or Nagad to your number.",
      "Delivery charges are not refunded, unless the mistake was ours.",
    ],
  },
  {
    title: "Order cancellation",
    items: [
      "You can cancel your order for free any time before it is shipped. Just message us on WhatsApp with your order number.",
      "Customized jerseys cannot be cancelled once printing has started.",
      "If you refuse a parcel at delivery without a valid reason, you may be asked to pay the delivery charge before we accept your next order.",
    ],
  },
];

export const metadata: Metadata = {
  title: "Return & Exchange Policy | Kickwear",
  description: `Return and exchange policy of Kickwear. Wrong or damaged jersey? Tell us within ${RETURN_DAYS} days of delivery.`,
  alternates: { canonical: "/return-policy" },
};

export default function ReturnPolicyPage() {
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Assalamu Alaikum, I want to return / exchange my order.",
  )}`;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 text-center">
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <RotateCcw className="h-6 w-6" />
        </span>
        <h1 className="font-display text-3xl font-bold md:text-4xl">
          Return &amp; Exchange Policy
        </h1>
        <p className="mt-2 text-muted-foreground">
          At Kickwear, we want you to love your jersey. If something is not right, we will fix
          it. Please read this policy before placing your order.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Last updated: {LAST_UPDATED}</p>
      </div>

      <div className="space-y-6">
        {SECTIONS.map((s, i) => (
          <section key={s.title} className="rounded-2xl border border-border/60 bg-card p-5">
            <h2 className="mb-3 flex items-start gap-3 font-semibold">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span className="pt-0.5">{s.title}</span>
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              {s.intro && <p>{s.intro}</p>}
              <ul className="list-disc space-y-2 pl-5">
                {s.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              {s.note && <p>{s.note}</p>}
            </div>
          </section>
        ))}

        <section className="rounded-2xl border border-border/60 bg-card p-5 text-sm text-muted-foreground">
          <h2 className="mb-2 flex items-start gap-3 font-semibold text-foreground">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {SECTIONS.length + 1}
            </span>
            <span className="pt-0.5">Contact us</span>
          </h2>
          <p>
            WhatsApp / Phone:{" "}
            <span className="font-semibold text-foreground">{PHONE_DISPLAY}</span>
          </p>
          <p className="mt-2">
            We reply every day. Kickwear may update this policy from time to time; the version
            on this page always applies.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-green-600 px-5 text-sm font-semibold text-white hover:bg-green-700"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp us
          </a>
          <Link
            href="/track-order"
            className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-semibold hover:bg-secondary"
          >
            Track your order
          </Link>
        </div>
      </div>
    </div>
  );
}