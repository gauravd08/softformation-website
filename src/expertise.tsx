import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const practices = [
  [
    "Applied AI",
    "Give staff a chatbot that cites company documents or a voice agent that books appointments. We connect OpenAI and other LLMs to your data using RAG.",
    [
      ["GPT & LLMs", "ai-development"],
      ["Enterprise search", "enterprise-ai"],
      ["Voice agents", "ai-voice-agents"],
    ],
  ],
  [
    "Agents & automation",
    "Route a customer email, check an order and prepare a CRM update for approval. We build multi-agent workflows with LangChain, MCP tools and n8n.",
    [
      ["AI agents", "ai-agents"],
      ["Workflow automation", "business-automation"],
      ["API integration", "system-integration"],
    ],
  ],
  [
    "Web, mobile & SaaS",
    "Launch a customer portal, an iOS or Android app, or a platform for multiple businesses. Our engineers build the interfaces, backend APIs and databases together.",
    [
      ["Web apps", "web-development"],
      ["Mobile apps", "mobile-development"],
      ["SaaS platforms", "saas-development"],
    ],
  ],
  [
    "IoT & automotive",
    "Pair a vehicle with a tracker and follow it on a map. For indoor locations, we use Bluetooth Low Energy gateways and MQTT to estimate which bay it occupies.",
    [
      ["GPS & BLE", "iot-development"],
      ["Fleet management", "fleet-management"],
    ],
  ],
  [
    "Content & 3D",
    "Turn an approved script into multilingual videos with digital presenters, or let buyers take a product apart in their browser with Three.js and WebGL.",
    [
      ["AI content production", "ai-content"],
      ["Interactive 3D", "digital-experiences"],
    ],
  ],
  [
    "Cloud & DevOps",
    "Move an existing application to the cloud, automate releases and monitor errors. We plan migrations in stages so your team can roll back a change.",
    [
      ["Cloud infrastructure", "cloud-devops"],
      ["Modernization", "software-modernization"],
    ],
  ],
] as const;

export default function Expertise() {
  return (
    <section
      className="expertise wrap"
      id="services"
      aria-labelledby="expertise-title"
    >
      <div className="scope">
        <h2 id="expertise-title">
          What we <em>build.</em>
        </h2>
        <Link href="/services">
          All engineering services <ArrowUpRight />
        </Link>
      </div>
      {practices.map(([name, copy, links], i) => (
        <div className="practice" key={name}>
          <h3>
            <small aria-hidden="true">0{i + 1}</small>
            {name}
          </h3>
          <p>{copy}</p>
          <div>
            {links.map(([label, path]) => (
              <Link key={path} href={"/services/" + path}>
                {label}
                <ArrowUpRight />
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
