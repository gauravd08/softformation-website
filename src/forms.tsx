"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
export function Preferences() {
  const [choice, set] = useState("Essential only");
  useEffect(() => {
    try {
      if (localStorage.getItem("sf-consent") === "all") {
        const frame = requestAnimationFrame(() => set("All"));
        return () => cancelAnimationFrame(frame);
      }
    } catch {}
  }, []);
  function save(all: boolean) {
    try {
      localStorage.setItem("sf-consent", all ? "all" : "essential");
      set(all ? "All" : "Essential only");
    } catch {
      set("Storage unavailable. Essential only");
    }
  }
  return (
    <>
      <p>
        We store this choice on your device. Optional analytics are currently
        inactive.
      </p>
      <p role="status">Current preference · {choice}</p>
      <div className="flex gap-4 flex-wrap">
        <button className="btn" onClick={() => save(false)}>
          Essential only
        </button>
        <button className="btn" onClick={() => save(true)}>
          Accept all
        </button>
      </div>
    </>
  );
}
export function Contact() {
  const [busy, setBusy] = useState(false),
    [message, status] = useState("");
  return (
    <form
      className="grid gap-5 mt-10"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget;
        setBusy(true);
        status("");
        try {
          const res = await fetch("/api/inquiry", {
            method: "POST",
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
            headers: { "Content-Type": "application/json" },
          });
          if (!res.ok) {
            status(
              res.status === 429
                ? "Too many attempts. Please try later or use email."
                : res.status === 400
                  ? "Check your email and enter at least 15 characters about your project."
                  : "Sending is unavailable. Your details are still here. Please use the email above.",
            );
            return;
          }
          status("Your inquiry was accepted for delivery. Thank you.");
          form.reset();
        } catch {
          status("We could not confirm delivery. Please use email.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Full name
        <input required name="name" autoComplete="name" maxLength={100} />
      </label>
      <label>
        Work email
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
        />
      </label>
      <label>
        Company (optional)
        <input name="company" maxLength={120} />
      </label>
      <label>
        Project topic (optional)
        <input
          name="topic"
          maxLength={140}
          ref={(node) => {
            if (node && !node.defaultValue)
              node.defaultValue =
                new URLSearchParams(location.search)
                  .get("topic")
                  ?.slice(0, 140) || "";
          }}
        />
      </label>
      <label>
        Project description (15 characters minimum)
        <textarea
          required
          name="message"
          rows={5}
          minLength={15}
          maxLength={3000}
        />
      </label>
      <input
        hidden
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-label="Leave empty"
      />
      <small>
        Leave out confidential details. Read our{" "}
        <Link href="/privacy">privacy policy</Link>.
      </small>
      <button disabled={busy} className="btn">
        {busy ? "Sending…" : "Send inquiry"}
      </button>
      <strong role="status">{message}</strong>
    </form>
  );
}
