"use client";
import { usePlayback } from "./playback";
import { useState } from "react";
const flows: Record<string, string[][]> = {
  "vehicle-location": [
    [
      "Pair",
      "An installer pairs the vehicle identification number (VIN) with the tracker’s IMEI. The pairing follows the vehicle across account transfers.",
    ],
    [
      "Locate",
      "The dealer sees the latest GPS report and its timestamp on the outdoor map.",
    ],
    [
      "Inside",
      "In the indoor pilot, gateways report tag strength over MQTT. Old readings expire so yesterday’s position can’t be mistaken for a live fix.",
    ],
  ],
  "content-studio": [
    [
      "Script",
      "A reviewer approves the source script on a phone before production starts.",
    ],
    [
      "Localize",
      "Dutch and US English versions each need their own voice, timing and subtitles.",
    ],
    [
      "Deliver",
      "Each account has a Google Drive destination for its video, caption and cover. Publishing stays with the account owner.",
    ],
  ],
  "department-platform": [
    [
      "Sign in",
      "Two-step sign-in establishes the user and their company. Roles limit the tools each user can access.",
    ],
    [
      "Delegate",
      "The proposed AI CEO hands a task to a department with a defined budget and permissions.",
    ],
    [
      "Intervene",
      "The operator can check access logs or stop processing. These controls are in the test environment.",
    ],
  ],
  publishing: [
    [
      "Migrate",
      "Move articles and their English and French counterparts from Umbraco into Sanity.",
    ],
    [
      "Review",
      "An editor requests Azure AI suggestions and decides which tags to retain.",
    ],
    [
      "Publish",
      "Next.js presents each article in its language. The separate membership sign-in phase is still planned.",
    ],
  ],
  "request-routing": [
    [
      "Read",
      "A delivery request arrives by email. The agent extracts the order reference and requested date.",
    ],
    [
      "Check",
      "The order and scheduling checks run independently. An unmatched order goes to a person.",
    ],
    [
      "Approve",
      "A dispatcher confirms the change before the CRM receives the update. Repeated requests use the same operation ID.",
    ],
  ],
  tag: [
    ["Separate", "Inspect how the enclosure surrounds the circuit board."],
    [
      "Compare",
      "Switch the finish between graphite and silver under the same lighting.",
    ],
    [
      "Reassemble",
      "Rotate the assembled concept to inspect its profile. The model illustrates a design idea.",
    ],
  ],
};
export default function Sequence({ slug }: { slug: string }) {
  const [step, set] = useState(0);
  const stages = flows[slug];
  const playback = usePlayback(
    "walkthrough",
    () => set((v) => (v + 1) % 3),
    6500,
  );
  if (!stages) return null;
  return (
    <section className="sequence" {...playback.hostProps}>
      <h2>How it works</h2>
      <div>
        {stages.map(([name], i) => (
          <button key={name} aria-pressed={step === i} onClick={() => set(i)}>
            <small>0{i + 1}</small>
            {name}
          </button>
        ))}
      </div>
      <p key={step} aria-live={playback.running ? "off" : "polite"}>
        {stages[step][1]}
      </p>
      {playback.control}
    </section>
  );
}
