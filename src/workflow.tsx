"use client";
import { useState } from "react";
import {
  Mail,
  BrainCircuit,
  UserCheck,
  Database,
  ArrowRight,
} from "lucide-react";
const labels = ["Email", "AI review", "Approval", "CRM"];
const copy = [
  "“Can I move my delivery to Friday?” A sample email arrives with order 407.",
  "The agent matches order 407 and suggests Friday. A dispatcher must confirm the available slot.",
  "The dispatcher checks the customer and delivery window. Approve the change to continue.",
  "Order 407 now shows Friday. The approval and original message stay together in the activity log.",
];
export default function Workflow() {
  const [step, set] = useState(0);
  return (
    <section id="ai-services" className="flow">
      <div className="wrap text-center">
        <span className="tag">Interactive example · Simulation</span>
        <h2>Follow a customer request.</h2>
        <ol className="flex justify-between">
          {[Mail, BrainCircuit, UserCheck, Database].map((Icon, i) => (
            <li key={i} aria-current={step === i ? "step" : undefined}>
              <Icon />
              {labels[i]}
            </li>
          ))}
        </ol>
        <p aria-live="polite">{copy[step]}</p>
        <button className="btn" onClick={() => set((step + 1) % 4)}>
          {
            ["Run example", "Review suggestion", "Approve change", "Run again"][
              step
            ]
          }{" "}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
