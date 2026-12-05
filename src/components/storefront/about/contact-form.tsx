"use client";

import { useState } from "react";
import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ArrowDown2, ArrowRight2, TickCircle } from "@/lib/iconsax";
import { createClient } from "@/lib/supabase/client";
import { CONTACT, CONTACT_TOPICS, type ContactTopic } from "@/lib/storefront/contact";

type Fields = { name: string; phone: string; email: string; topic: ContactTopic; order: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const input =
  "w-full rounded-xl border bg-white px-4 py-3 text-base leading-6 tracking-[-0.1px] text-[#181b25] placeholder:text-[#717784] transition-colors focus:border-[#89122e] focus:outline-none focus:ring-2 focus:ring-[#89122e]/15";
const label = "text-sm font-medium leading-5 tracking-[-0.1px] text-[#181b25]";
const optional = <span className="font-normal text-[#717784]"> (optional)</span>;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  const digits = f.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 11) e.phone = "Enter a valid Bangladeshi mobile number, e.g. 1712-345678.";
  if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = "That email doesn’t look right.";
  if (f.message.trim().length < 5) e.message = "Tell us a little more so we can help.";
  return e;
}

export function ContactForm({ initialTopic }: { initialTopic: ContactTopic }) {
  const [f, setF] = useState<Fields>({ name: "", phone: "", email: "", topic: initialTopic, order: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setF((p) => ({ ...p, [k]: e.target.value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`contact-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setState("sending");
    const digits = f.phone.replace(/\D/g, "").replace(/^0/, "");
    const supabase = createClient() as unknown as SupabaseClient; // table is newer than generated types
    const { error } = await supabase.from("contact_messages").insert({
      full_name: f.name.trim(),
      phone: `+880${digits}`,
      email: f.email.trim() || null,
      topic: f.topic,
      order_number: f.order.trim() || null,
      message: f.message.trim(),
    });
    setState(error ? "error" : "sent");
  }

  if (state === "sent") {
    return (
      <div
        id="message"
        role="status"
        className="flex w-full scroll-mt-28 flex-col items-center gap-4 rounded-[24px] border border-[#e1e4ea] px-6 py-16 text-center md:px-10"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
          <TickCircle size={28} variant="Linear" />
        </span>
        <h2 className="text-2xl font-medium leading-8 tracking-[-0.1px] text-[#181b25]">JazakAllah khair, {f.name.split(" ")[0]}</h2>
        <p className="max-w-[440px] text-base leading-6 text-[#525866]">
          Your message is with our team. We’ll reply on {f.email ? "email or " : ""}+880 {f.phone} within 24 hours, usually much sooner.
        </p>
        <button
          type="button"
          onClick={() => {
            setF((p) => ({ ...p, order: "", message: "" }));
            setState("idle");
          }}
          className="mt-2 text-base font-medium text-[#750d2e] underline underline-offset-2"
        >
          Send another message
        </button>
      </div>
    );
  }

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`contact-${k}-error`} className="text-sm text-[#c0392b]">
        {errors[k]}
      </p>
    ) : null;
  const ring = (k: keyof Fields) => (errors[k] ? "border-[#c0392b]" : "border-[#e1e4ea]");
  const aria = (k: keyof Fields) =>
    errors[k] ? { "aria-invalid": true as const, "aria-describedby": `contact-${k}-error` } : {};

  return (
    <form
      id="message"
      noValidate
      onSubmit={submit}
      className="flex w-full min-w-0 scroll-mt-28 flex-col gap-6 rounded-[20px] border border-[#e1e4ea] p-5 md:rounded-[24px] md:p-10"
    >
      <div className="flex flex-col gap-1.5 tracking-[-0.1px]">
        <h2 className="text-[22px] font-medium leading-8 text-[#181b25] md:text-2xl">Send us a message</h2>
        <p className="text-base leading-6 text-[#525866]">Fill in the form and we’ll get back to you within 24 hours.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-name" className={label}>
            Full name
          </label>
          <input
            id="contact-name"
            autoComplete="name"
            value={f.name}
            onChange={set("name")}
            placeholder="e.g. Nusrat Jahan"
            className={`${input} ${ring("name")}`}
            {...aria("name")}
          />
          {err("name")}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-phone" className={label}>
            Phone number
          </label>
          <div
            className={`flex items-center gap-[10px] rounded-xl border bg-white px-4 py-3 focus-within:border-[#89122e] focus-within:ring-2 focus-within:ring-[#89122e]/15 ${ring("phone")}`}
          >
            <span className="text-base font-medium leading-6 text-[#181b25]">+880</span>
            <span aria-hidden className="h-5 w-px bg-[#e1e4ea]" />
            <input
              id="contact-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={f.phone}
              onChange={set("phone")}
              placeholder="1712-345678"
              className="min-w-0 flex-1 bg-transparent text-base leading-6 tracking-[-0.1px] text-[#181b25] placeholder:text-[#717784] focus:outline-none"
              {...aria("phone")}
            />
          </div>
          {err("phone")}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-email" className={label}>
            Email{optional}
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={f.email}
            onChange={set("email")}
            placeholder="you@example.com"
            className={`${input} ${ring("email")}`}
            {...aria("email")}
          />
          {err("email")}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-topic" className={label}>
            What’s it about?
          </label>
          <div className="relative">
            <select
              id="contact-topic"
              value={f.topic}
              onChange={set("topic")}
              className={`${input} ${ring("topic")} appearance-none pr-11`}
            >
              {CONTACT_TOPICS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <ArrowDown2
              size={20}
              variant="Linear"
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#525866]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-order" className={label}>
          Order number{optional}
        </label>
        <input
          id="contact-order"
          value={f.order}
          onChange={set("order")}
          placeholder="e.g. MQ-23904"
          className={`${input} ${ring("order")}`}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className={label}>
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          maxLength={4000}
          value={f.message}
          onChange={set("message")}
          placeholder="Tell us how we can help…"
          className={`${input} ${ring("message")} min-h-[140px] resize-y py-[14px]`}
          {...aria("message")}
        />
        {err("message")}
      </div>

      {state === "error" && (
        <p role="alert" className="rounded-xl bg-[#fdf1f4] px-4 py-3 text-sm text-[#750d2e]">
          We couldn’t send that just now. Please try again, or WhatsApp us on{" "}
          <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="font-medium underline">
            {CONTACT.phoneDisplay}
          </a>
          .
        </p>
      )}

      <div className="flex flex-col-reverse items-start gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm leading-5 tracking-[-0.1px] text-[#717784]">
          By sending this form, you agree to our{" "}
          <Link href="/privacy-policy" className="text-[#181b25] underline underline-offset-2">
            Privacy policy
          </Link>
          .
        </p>
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-brand-background,#89122e)] px-5 py-4 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e] disabled:cursor-not-allowed disabled:bg-[#f9d4cc] disabled:text-white disabled:opacity-100 disabled:shadow-none disabled:hover:bg-[#f9d4cc] md:w-auto"
        >
          {state === "sending" ? "Sending…" : "Send message"}
          <ArrowRight2 size={20} variant="Linear" />
        </button>
      </div>
    </form>
  );
}
