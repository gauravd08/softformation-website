export type Story = {
  title: string;
  summary: string;
  sections: [string, string][];
  related: string;
};
export const pages: Record<string, Story> = {};
function add(
  path: string,
  title: string,
  summary: string,
  one: string,
  two: string,
  related: string,
) {
  const [a, b] = path.startsWith("services/")
    ? ["What we build", "How we test it"]
    : path.startsWith("industries/")
      ? ["A typical bottleneck", "A practical starting point"]
      : path.startsWith("work/")
        ? ["The design", "What to measure"]
        : ["Where to start", "What to check"];
  pages[path] = {
    title,
    summary,
    sections: [
      [a, one],
      [b, two],
    ],
    related,
  };
}
add(
  "services/ai-agents",
  "AI agents",
  "Give your team a way to act on incoming requests across email, internal documents and customer records.",
  "An AI coordinator can act as a virtual CEO, routing requests to specialist agents in sales, operations and finance. Each agent retrieves only the records its role permits. A human approves sensitive decisions and every action carries the request ID.",
  "Replay representative requests against a sandbox. Check wrong-account matches, missing information and duplicate events before granting write access.",
  "work/request-routing",
);
add(
  "services/business-automation",
  "Business automation",
  "Stop retyping the same order into your inbox, billing system and delivery queue.",
  "We connect APIs, webhooks and tools such as n8n. Each workflow has a clear owner for exceptions and a history of completed steps.",
  "Simulate delayed webhooks, duplicate orders and a billing outage. Compare completed orders with the source ledger before switching over.",
  "insights/agents-or-rules",
);
add(
  "services/ai-voice-agents",
  "AI voice agents",
  "Handle routine calls, check availability and pass complex questions to a person with the conversation context.",
  "A voice service connects speech recognition, a booking API and a phone provider. The caller hears a confirmation only after the reservation succeeds.",
  "Use sample calls with interruptions, background noise and unusual names. Check transfer success, appointment accuracy and cost per resolved call.",
  "work/request-routing",
);
add(
  "services/enterprise-ai",
  "Enterprise search and RAG",
  "Help staff find answers in policies, manuals and internal knowledge bases with links to the source.",
  "We index versioned documents and filter retrieval by the reader’s permissions. Answers include citations and a route to a specialist when evidence is incomplete.",
  "Use a question set with known answers, conflicting policy versions and restricted documents. Review citation accuracy and access boundaries.",
  "services/ai-agents",
);
add(
  "services/ai-content",
  "AI content production",
  "Turn one approved script into localized video, caption and cover variations while keeping editorial control.",
  "A production queue tracks the script, consent records, language variants, render jobs and destination folders. Editors can reject one version without rerunning the entire batch.",
  "Review pronunciation, timing and the approved source for each language. Track cost per accepted output and check delivery permissions.",
  "work/content-studio",
);
add(
  "services/custom-software",
  "Custom software engineering",
  "Replace a spreadsheet-driven process with software that fits the way people work across departments.",
  "We map the handoffs, build a shared data model and deliver one complete workflow first. Existing systems stay available while teams compare results.",
  "Walk through routine and exceptional cases with users. Reconcile imported data and rehearse recovery before migrating the next team.",
  "engagement-models",
);
add(
  "services/saas-development",
  "SaaS development",
  "Build a subscription product with tenant isolation, role-based access and a path from first customer to recurring billing.",
  "We design the account hierarchy, invitations and entitlements alongside the product workflow. Billing events update access through an auditable subscription record.",
  "Exercise plan changes, cancelled payments and simultaneous invitations. Check tenant boundaries in search, exports and background jobs.",
  "industries/technology",
);
add(
  "services/web-development",
  "Web applications",
  "Give customers and staff a responsive portal for orders, service requests and operational data.",
  "We combine accessible interfaces, typed APIs and server-rendered content. Live updates are reserved for views where stale information changes a decision.",
  "Test keyboard use, narrow screens and slow networks. Set performance budgets around the most common tasks.",
  "services/custom-software",
);
add(
  "services/mobile-development",
  "Mobile applications",
  "Let field teams capture updates at the point of work, including locations with unreliable coverage.",
  "Cross-platform applications can queue scans and photos locally, show pending changes and resume uploads when connectivity returns.",
  "Interrupt uploads, expire a session and edit a record on two devices. Check that conflicts are visible and recoverable.",
  "industries/logistics",
);
add(
  "services/software-modernization",
  "Software modernization",
  "Move one business process at a time while the existing application continues to serve customers.",
  "We document existing behavior, introduce adapters and migrate a small group of users behind a controlled rollout.",
  "Compare outputs on the same inputs and rehearse rollback. Keep old URLs and data exports working through the transition.",
  "services/system-integration",
);
add(
  "services/system-integration",
  "System integration",
  "Connect customer, inventory and payment systems without making staff reconcile every update manually.",
  "We map identifiers, decide which system owns each field and introduce queues where downstream systems can be unavailable.",
  "Replay messages out of order. Check that retries preserve the original transaction and that failed records are visible to operations.",
  "industries/ecommerce",
);
add(
  "services/iot-development",
  "IoT and connected devices",
  "Bring signals from field hardware into a dashboard that explains where an asset was last seen.",
  "Gateways forward telemetry through MQTT or HTTP. A device registry maps hardware IDs to assets and stores timestamps, signal quality and location context.",
  "Test gateway outages, weak signals and stale readings. Compare the displayed zone with physical checks at known locations.",
  "work/vehicle-location",
);
add(
  "services/fleet-management",
  "GPS and fleet management",
  "Help dispatchers find vehicles, identify inactive trackers and investigate unexpected movements.",
  "A map connects vehicle records to device assignments, trip history and geofence alerts. Staff can see when a position was last updated.",
  "Drive known routes and compare reported events with time-stamped observations. Check boundary drift, device swaps and offline periods.",
  "industries/automotive",
);
add(
  "services/cloud-devops",
  "Cloud and DevOps",
  "Make deployments repeatable and give engineers a clear way to diagnose slow or failing services.",
  "We package applications, configure CI, centralize logs and define alerts for the customer journeys that matter most.",
  "Rehearse restore and rollback, measure recovery time and check that alerts reach the responsible person.",
  "services/software-modernization",
);
add(
  "services/digital-experiences",
  "Interactive product experiences",
  "Help buyers inspect a complex product online before requesting a quotation.",
  "We plan views around buyer questions, from component placement to configuration. Optimized 3D assets load on demand with accessible stills as a fallback.",
  "Measure load time on mobile and check that keyboard users can access the same specifications.",
  "services/web-development",
);
add(
  "services/technology-consulting",
  "Technology consulting",
  "Get a technical plan before committing to a major build or migration.",
  "We review constraints, existing architecture and recurring expenses. The output is a prioritized roadmap with alternatives, dependencies and estimated effort.",
  "Validate the riskiest assumption with a small prototype and agree on a decision threshold before expanding scope.",
  "engagement-models",
);
add(
  "services/ai-development",
  "AI development",
  "Choose a process where prediction, retrieval or language understanding can change a measurable outcome.",
  "We compare a rules-based baseline with a model-assisted prototype. The pilot captures corrections, latency and usage costs.",
  "Evaluate on held-out examples and agree on escalation rules before connecting live systems.",
  "insights/agents-or-rules",
);
add(
  "industries/automotive",
  "Automotive and dealerships",
  "Connect vehicle inventory, key custody and tracker assignments across dealership locations.",
  "A vehicle moves into a workshop. Its outdoor GPS location stops updating while the key moves to a different cabinet. Staff need to know which record to trust.",
  "Pilot one location with a VIN-to-device register and an indoor gateway. Display the timestamp and source beside each location.",
  "work/vehicle-location",
);
add(
  "industries/logistics",
  "Logistics and transportation",
  "Give dispatchers an exception queue for overdue stops, delayed shipments and missing device updates.",
  "A silent tracker can look like a parked vehicle. That distinction affects which driver receives a call.",
  "Combine planned stops, device heartbeat and recent motion on one route. Review false alarms with dispatchers.",
  "services/fleet-management",
);
add(
  "industries/technology",
  "SaaS and technology",
  "Support account growth with self-service onboarding, billing and product integrations.",
  "Sales negotiates an enterprise plan that needs an approval hierarchy and different permissions for every workspace.",
  "Model one account hierarchy and test how invitations, exports and plan changes behave for each role.",
  "services/saas-development",
);
add(
  "industries/ecommerce",
  "E-commerce and retail",
  "Connect stock availability and customer support across online and physical stores.",
  "A return is recorded in one channel while inventory remains unchanged in another. Staff check several systems before responding.",
  "Trace one product from purchase to return. Reconcile refund and stock events before automating customer updates.",
  "work/request-routing",
);
add(
  "industries/hospitality",
  "Hospitality and restaurants",
  "Bring POS exports, supplier costs and daily sales into a consistent operating view.",
  "Individual locations export different file formats and close their tills at different times.",
  "Normalize one week of files, flag missing days and compare totals with store reports before rolling out to more locations.",
  "services/system-integration",
);
add(
  "industries/real-estate",
  "Real estate",
  "Route inquiries from listings and phone calls to the right agent with current viewing availability.",
  "Several brokers can receive the same inquiry while a viewing slot is being booked.",
  "Connect one listing feed to agent calendars and measure confirmed viewings and duplicate follow-ups.",
  "services/ai-voice-agents",
);
add(
  "industries/media",
  "Media and publishing",
  "Coordinate translations, editorial approvals and content delivery across channels.",
  "Editors revise a source article after the translated version enters production. Readers can receive outdated information.",
  "Link translations to the source revision and flag changes for editorial review before publishing.",
  "work/content-studio",
);
add(
  "work/vehicle-location",
  "Where is the vehicle?",
  "Delivered · VIN and IMEI pairing, account transfers and outdoor map tracking. Indoor service bay positioning is a separate pilot.",
  "A VIN links to a GPS tracker and BLE tag. Outdoor reports supply coordinates. Indoor gateways send tag observations through MQTT. A zone estimate uses recent signals and expires when data goes stale. The operator sees the source and time of each observation.",
  "Walk a known route through the lot and workshop. Record zone accuracy, transition delay and time spent searching. Treat ambiguous observations as uncertain.",
  "insights/gps-and-ble",
);
add(
  "work/request-routing",
  "From inbox to CRM",
  "Proof of concept · A support workflow for resolving a delivery change without losing the original message.",
  "An agent classifies the email and retrieves the order. The operator verifies the proposed change. An idempotent API call writes the approved note and records who approved it.",
  "Track the correction rate, manual handling time and duplicate writes. Route unmatched requests to a human queue.",
  "services/ai-agents",
);
add(
  "work/content-studio",
  "One script, multiple languages",
  "In development · A production workflow for Dutch and US English video and carousel variations with Google Drive delivery.",
  "An approved script creates language-specific render jobs. Each version goes through editorial review on a phone. Approved files, captions and covers are copied to the correct account folder. Publishing remains a separate decision.",
  "Compare turnaround time, revision count and cost per accepted asset. Check consent and usage rights before creating media.",
  "services/ai-content",
);
add(
  "insights/agents-or-rules",
  "Does this workflow need an AI agent?",
  "Use rules for predictable decisions. Consider AI where someone must interpret varied language or incomplete context.",
  "Take a delivery change. A model can recognize the request in a long email. Ordinary code can check whether the parcel has shipped. Keep the shipping policy in the order system so a policy change has one owner.",
  "Replay past requests with identifiers removed. Count incorrect actions, unnecessary escalations and minutes saved after review. If a simple form achieves the same result, start there.",
  "services/business-automation",
);
add(
  "insights/gps-and-ble",
  "GPS or BLE for asset tracking?",
  "GPS provides outdoor coordinates. Bluetooth gateways can help estimate indoor zones when a roof or surrounding structures obstruct satellite signals.",
  "Map the decisions people make. A dispatcher needs road position while a technician may only need a bay number. Place gateways near the zones that matter and collect readings with doors open and closed.",
  "Signal strength varies around metal and moving vehicles. Compare several observations, avoid switching zones on a single noisy reading and show when data expires.",
  "services/iot-development",
);
add(
  "about",
  "About Softformation",
  "Based in Mohali, India, we build software, automate workflows and connect field devices to business systems.",
  "Our first conversation follows a real task from beginning to end. We ask who makes each decision, where information lives and what happens when a step fails.",
  "We agree on one working slice, review it with the people who use it and document decisions before expanding the system.",
  "engagement-models",
);
add(
  "engagement-models",
  "Ways to work together",
  "Choose the commitment that fits what you know about the project today.",
  "For uncertain scope, start with a technical assessment. For a defined deliverable, agree on milestones and acceptance criteria. For ongoing product development, use a dedicated team with regular reviews.",
  "Compare engineering fees, third-party subscriptions and expected operating costs separately. Agree on maintenance ownership, access and handover before launch.",
  "contact",
);
export const group = (name: string) =>
  Object.entries(pages).filter(([path]) => path.startsWith(name + "/"));
add(
  "technologies",
  "Technology expertise",
  "We match tools to the problem, the operating budget and the team that will maintain the system.",
  "For web and mobile products we use React, Next.js, TypeScript, React Native and Flutter. Node.js services connect PostgreSQL, MySQL or MongoDB with existing APIs. Redis can handle short-lived state and queues.",
  "For AI workflows we evaluate retrieval, tool permissions and usage costs across providers. For hardware, test MQTT delivery, BLE coverage and GPS freshness in the field. AWS, Docker and Nginx support deployment when the project calls for them.",
  "services/technology-consulting",
);
add(
  "work/department-platform",
  "An AI office for multiple companies",
  "In development · How can a team delegate tasks to AI departments while keeping company data and spending separate?",
  "The test environment separates companies and roles. Two-step sign-in, access logs, budget limits and an emergency stop give operators control. The AI CEO design routes work across twelve departments.",
  "Test cross-company access, revoked permissions and budget exhaustion before granting a department access to external tools.",
  "services/enterprise-ai",
);
add(
  "work/publishing",
  "One newsroom, two languages",
  "Delivered migration phase · Editors needed to move English and French articles from Umbraco while retaining control over publication.",
  "Next.js presents articles from Sanity. An editor can request Azure AI tag suggestions and review them alongside the bilingual content. Member authentication is a separate planned phase.",
  "Compare source and destination slugs, translation links, article images and metadata. Review tag suggestions in both languages.",
  "services/web-development",
);
add(
  "work/tag",
  "A closer look at the tracker",
  "Interactive concept · A product buyer needs to understand how a compact tracker fits together.",
  "React Three Fiber renders the enclosure and electronics as independent parts. Separate the layers, change the finish and rotate the assembly to inspect it.",
  "Check scale and materials against approved product drawings before using a model in a catalogue.",
  "services/digital-experiences",
);
const archive = [
  [
    "knowledge",
    "Enterprise knowledge assistant",
    "How can staff verify an answer against a company policy?",
    "Search permission-filtered documents with LangChain and give an OpenAI model the relevant passages. Link each answer to its source.",
    "Test conflicting policies and questions with no supporting passage.",
    "ai-development",
  ],
  [
    "tenants",
    "Multi-tenant SaaS",
    "Several customers share an application but need separate users, data and plans.",
    "Resolve membership on the server and scope API requests, database queries and background jobs to that customer.",
    "Try the same record identifier with two different customer accounts.",
    "saas-development",
  ],
  [
    "hub",
    "Agent workflow hub",
    "Sales teams copy notes between email and their CRM.",
    "Use MCP tools to find the matching account and prepare an update. Show the operator the exact change before writing.",
    "Replay a request after a timeout and check for duplicate notes.",
    "business-automation",
  ],
  [
    "portal",
    "Patient portal",
    "Patients need one place to manage appointments and view documents.",
    "Connect a responsive web portal to scheduling and document APIs with role-based access and an audit trail.",
    "Check revoked access, shared devices and appointment conflicts.",
    "web-development",
  ],
  [
    "payments",
    "Mobile finance app",
    "A dropped connection leaves a customer unsure whether a transfer finished.",
    "Keep an operation identifier on the phone and retrieve the server’s status before retrying.",
    "Disconnect after confirmation and compare the receipt with the underlying transaction.",
    "mobile-development",
  ],
  [
    "commerce",
    "Commerce concierge",
    "Shoppers need product advice that reflects available inventory.",
    "Retrieve catalogue details and query live stock before presenting options. Forward exceptions to support.",
    "Test unavailable variants and price changes during checkout.",
    "ai-agents",
  ],
];
for (const [slug, title, problem, design, check, service] of archive)
  add(
    "work/" + slug,
    title,
    "Representative scenario · " + problem,
    design,
    check,
    "services/" + service,
  );
