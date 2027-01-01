"use client";
import { useState } from "react";
import { ArrowRight, Mail, ScanLine, UserCheck, Database } from "lucide-react";
const steps = [
  [
    "Inbound email",
    "Can I move my delivery to Friday?",
    "Customer request · Order 407",
    "Run example",
  ],
  [
    "AI review",
    "Order matched. Friday is available.",
    "Proposed change · Awaiting approval",
    "Review suggestion",
  ],
  [
    "Human approval",
    "Move delivery from Wednesday to Friday?",
    "Dispatcher review · Slot reserved",
    "Approve change",
  ],
  [
    "CRM update",
    "Friday delivery confirmed.",
    "Order 407 · Change recorded",
    "Run again",
  ],
];
export default function Workflow() {
  const [stage, set] = useState(0);
  const Icon = [Mail, ScanLine, UserCheck, Database][stage];
  return (
    <section id="ai-services" className="lab">
      <div className="wrap">
        <div>
          <span className="signal">03 / Workflow simulation</span>
          <h2>
            One email.
            <br />
            Four steps.
          </h2>
          <ol>
            {steps.map(([title], i) => (
              <li key={title} aria-current={stage === i ? "step" : undefined}>
                0{i + 1} &nbsp; {title}
              </li>
            ))}
          </ol>
        </div>
        <div className="terminal">
          <div aria-live="polite" key={stage}>
            <Icon size={38} />
            <p>{steps[stage][1]}</p>
            <small>{steps[stage][2]}</small>
          </div>
          <button className="btn" onClick={() => set((stage + 1) % 4)}>
            {steps[stage][3]}
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
