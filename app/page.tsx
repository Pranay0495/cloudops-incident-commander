'use client';

import { useMemo, useState } from 'react';

type Scenario = {
  id: string;
  service: string;
  title: string;
  meaning: string;
  owner: string;
  slo: string;
  signal: string;
  severity: string;
  hypothesis: string;
  rollback: string;
  customerImpact: string;
  businessImpact: string;
  riskScore: number;
  evidence: string[];
  timeline: string[];
  recoveryPlan: string[];
};

const scenarios: Scenario[] = [
  {
    id: 'checkout',
    service: 'checkout-api',
    title: 'Checkout is failing',
    meaning: 'Customers are trying to pay, but checkout is slow and some payments fail.',
    owner: 'Payments SRE',
    slo: '99.9% checkout success',
    signal: 'P95 latency 2.8s, 5xx rate 8.7%',
    severity: 'SEV-2',
    hypothesis: 'retry-policy=v2 doubled payment-service calls under load',
    rollback: 'route 100% traffic back to checkout-api:v41',
    customerImpact: 'Cart completion dropped for 18% of active sessions',
    businessImpact: '$18.4k estimated revenue at risk in the first hour',
    riskScore: 86,
    evidence: [
      'Deploy v42 started 11 minutes before the error spike',
      'Payment-service calls per checkout request increased from 1.1 to 2.7',
      'No database saturation; latency is concentrated in downstream payment calls',
    ],
    timeline: [
      '10:02 deploy detected',
      '10:08 5xx rate crosses alert threshold',
      '10:10 agents gather logs and traces',
      '10:13 rollback plan prepared for approval',
    ],
    recoveryPlan: [
      'Freeze new checkout deployments',
      'Shift traffic from v42 to v41',
      'Watch 5xx rate and checkout completion for 15 minutes',
      'Open post-incident review with retry-policy owner',
    ],
  },
  {
    id: 'search',
    service: 'catalog-search',
    title: 'Product search is slow',
    meaning: 'Customers can search products, but results are delayed during traffic.',
    owner: 'Search Platform',
    slo: 'P95 search under 700 ms',
    signal: 'query timeout rate 11.4%, CPU saturation 92%',
    severity: 'SEV-3',
    hypothesis: 'index compaction collided with a high-traffic promotion window',
    rollback: 'pause compaction job and scale search workers to 12 replicas',
    customerImpact: 'Search results delayed for regional storefront traffic',
    businessImpact: 'Promotion conversion is down 9.6% while search timeouts continue',
    riskScore: 71,
    evidence: [
      'Index compaction started during promotion traffic',
      'CPU stays above 90% on search workers',
      'Cache hit rate is normal, so the issue is compute contention',
    ],
    timeline: [
      '14:26 promotion traffic begins',
      '14:31 compaction job starts',
      '14:36 search timeouts increase',
      '14:39 scale-and-pause plan prepared',
    ],
    recoveryPlan: [
      'Pause index compaction until traffic normalizes',
      'Scale search workers to 12 replicas',
      'Keep cache warm during scale-out',
      'Resume compaction under a low-traffic maintenance window',
    ],
  },
  {
    id: 'billing',
    service: 'billing-worker',
    title: 'Invoices are stuck',
    meaning: 'The billing queue is growing, so enterprise invoices are delayed.',
    owner: 'Revenue Operations',
    slo: 'Invoice queue age under 10 min',
    signal: 'queue age 37 min, dead-letter messages 1,842',
    severity: 'SEV-1',
    hypothesis: 'schema migration created incompatible invoice payloads',
    rollback: 'disable migration flag and replay clean messages from checkpoint',
    customerImpact: 'Invoices delayed for enterprise accounts',
    businessImpact: '1,842 invoices delayed; enterprise SLA breach risk is high',
    riskScore: 94,
    evidence: [
      'Dead-letter messages share the same new invoice schema field',
      'Queue age is increasing even though workers are healthy',
      'Last known clean checkpoint exists before the migration flag rollout',
    ],
    timeline: [
      '18:44 migration flag enabled',
      '18:51 dead-letter queue starts growing',
      '19:03 invoice queue age reaches 37 minutes',
      '19:07 replay plan prepared for approval',
    ],
    recoveryPlan: [
      'Disable invoice schema migration flag',
      'Snapshot dead-letter queue before replay',
      'Replay clean messages from the last known checkpoint',
      'Escalate affected enterprise accounts to support',
    ],
  },
];

const agentSteps = [
  {
    agent: 'Watchtower',
    role: 'Monitoring agent',
    output: 'Detects abnormal service health from metrics, SLO burn, and deploy events.',
  },
  {
    agent: 'Logsmith',
    role: 'Evidence agent',
    output: 'Collects log excerpts, traces, release metadata, and blast radius.',
  },
  {
    agent: 'Rootline',
    role: 'Diagnosis agent',
    output: 'Compares competing hypotheses and selects the most likely root cause.',
  },
  {
    agent: 'Safeguard',
    role: 'Governance agent',
    output: 'Checks risk, prepares remediation, and blocks production change until approval.',
  },
  {
    agent: 'Comms',
    role: 'Communication agent',
    output: 'Drafts support updates, incident timeline, and postmortem notes.',
  },
];

const integrations = [
  'Gemini 3.5 reasoning layer',
  'ADK-style agent orchestration',
  'Cloud Logging evidence source',
  'Pub/Sub incident trigger',
  'Cloud Run deployment target',
  'BigQuery incident memory',
];

const demoFlow = [
  'Choose an incident. This simulates a cloud service problem.',
  'Run the agents. Each agent performs one part of incident response.',
  'Read the evidence. The system shows why it reached the diagnosis.',
  'Approve the fix. Risky recovery is blocked until a human approves it.',
];

const judgeCriteria = [
  {
    title: 'Operational utility',
    score: '40%',
    detail:
      'The agent removes real SRE busywork: alert triage, evidence gathering, diagnosis, recovery planning, and communication.',
  },
  {
    title: 'Architecture discipline',
    score: '30%',
    detail:
      'The design separates triggers, agent orchestration, evidence memory, safety approval, and deployment into clear cloud components.',
  },
  {
    title: 'Demo readiness',
    score: '30%',
    detail:
      'The demo is interactive, reproducible from GitHub, and structured so the video can show both product value and cloud proof.',
  },
];

const proofChecklist = [
  {
    item: 'Interactive incident demo',
    status: 'Ready',
    detail: 'Hosted app shows scenario selection, agent workflow, evidence, and approval gate.',
  },
  {
    item: 'Public source repository',
    status: 'Ready',
    detail: 'GitHub repo includes frontend, Cloud Run service, README, and architecture notes.',
  },
  {
    item: 'Cloud Run backend proof',
    status: 'Pending',
    detail: 'Deploy cloudrun-service to Google Cloud Run and show the service URL in the video.',
  },
  {
    item: 'Demo video',
    status: 'Pending',
    detail: 'Record website flow plus Cloud Run console/proof before final Devpost submit.',
  },
];

const safetyPolicies = [
  'No automatic rollback when customer impact is high',
  'Require approval for data replay, traffic shift, or schema rollback',
  'Log every agent decision with evidence and confidence',
  'Send customer-facing communication only after reviewer approval',
];

const architectureFlow = [
  'Alert enters through Pub/Sub',
  'Cloud Run orchestrator assigns specialist agents',
  'Agents query logs, traces, deploy metadata, and incident memory',
  'Gemini summarizes root cause and recovery options',
  'Governance gate blocks risky action until approval',
  'Postmortem memory improves the next incident response',
];

export default function Home() {
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [stepCount, setStepCount] = useState(3);
  const [approved, setApproved] = useState(false);

  const scenario = useMemo(
    () => scenarios.find((item) => item.id === scenarioId) ?? scenarios[0],
    [scenarioId],
  );

  const visibleSteps = agentSteps.slice(0, stepCount);
  const confidence = stepCount < 3 ? 54 : stepCount < 5 ? 81 : 92;

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-7 sm:px-8 lg:px-10">
          <nav className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-blue-700">
                All Things Agentic Hackathon
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-normal sm:text-5xl">
                CloudOps Incident Commander
              </h1>
            </div>
            <div className="w-fit rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
              Interactive demo
            </div>
          </nav>

          <section className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5">
            <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-normal text-slate-500">
                  Demo guide note
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-normal text-slate-950">
                  These notes explain the prototype; they are not production
                  incident data.
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  This page is a hackathon simulation. The guide notes are
                  included so judges can quickly understand what each part of
                  the demo represents: incident detection, evidence collection,
                  root-cause analysis, safe recovery planning, and human
                  approval.
                </p>
              </div>
              <div className="grid gap-2">
                {demoFlow.map((item, index) => (
                  <div
                    className="flex gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
                    key={item}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-800 text-xs font-semibold text-white">
                      {index + 1}
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-[1.12fr_0.88fr]">
            <div className="rounded-lg border border-slate-200 bg-slate-950 p-5 text-white shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-200">
                    Incident goal
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-normal sm:text-3xl">
                    Diagnose {scenario.service} degradation and prepare safe
                    recovery.
                  </h2>
                </div>
                <span className="w-fit rounded bg-red-500 px-3 py-1 text-sm font-semibold text-white">
                  {scenario.severity}
                </span>
              </div>
              <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
                A background fleet of specialist agents monitors simulated
                Google Cloud signals, gathers evidence, reaches a diagnosis,
                and blocks risky remediation until a human approves it.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Metric label="Current signal" value={scenario.signal} />
                <Metric label="Agent confidence" value={`${confidence}%`} />
                <Metric label="Risky actions" value={approved ? '1 approved' : '0 auto'} />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <Metric label="Service owner" value={scenario.owner} />
                <Metric label="SLO target" value={scenario.slo} />
                <Metric label="Risk score" value={`${scenario.riskScore}/100`} />
              </div>
              <div className="mt-4 rounded-md border border-white/10 bg-white/5 p-3">
                <p className="text-xs font-medium text-slate-400">
                  Business impact
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-200">
                  {scenario.businessImpact}
                </p>
              </div>
            </div>

            <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">
                Scenario selector
              </p>
              <div className="mt-4 grid gap-2">
                {scenarios.map((item) => (
                  <button
                    className={`rounded-md border px-4 py-3 text-left text-sm font-medium transition ${
                      item.id === scenario.id
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                    key={item.id}
                    onClick={() => {
                      setScenarioId(item.id);
                      setApproved(false);
                      setStepCount(3);
                    }}
                    type="button"
                  >
                    <span className="block">{item.service}</span>
                    <span className="mt-1 block text-xs font-normal text-slate-500">
                      {item.title}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-4 rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                <span className="font-semibold text-slate-800">
                  Selected incident:
                </span>{' '}
                {scenario.meaning}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-normal">
              Agent Fleet
            </h2>
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => setStepCount((value) => Math.min(5, value + 1))}
              type="button"
            >
              Run next agent
            </button>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            These are specialist AI agents. They work like a small response
            team: one watches metrics, one gathers evidence, one diagnoses, one
            checks safety, and one drafts communication.
          </p>
          <div className="mt-5 grid gap-3">
            {visibleSteps.map((step, index) => (
              <article
                className="rounded-md border border-slate-200 bg-slate-50 p-4"
                key={step.agent}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{step.agent}</h3>
                    <p className="text-sm text-slate-500">{step.role}</p>
                  </div>
                  <span className="rounded bg-white px-2 py-1 text-xs font-medium text-blue-700">
                    Step {index + 1}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  {step.output}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="grid gap-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold tracking-normal">
              Evidence Ledger
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              This table explains what the agents found and why they believe
              the selected root cause is likely.
            </p>
            <div className="mt-5 overflow-hidden rounded-md border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-3 py-3 font-semibold">Source</th>
                    <th className="px-3 py-3 font-semibold">Finding</th>
                  </tr>
                </thead>
                <tbody>
                  <Row source="Cloud Logging" finding={scenario.signal} />
                  <Row source="Deploy event" finding={scenario.hypothesis} />
                  <Row source="Blast radius" finding={scenario.customerImpact} />
                  {scenario.evidence.map((finding, index) => (
                    <Row
                      finding={finding}
                      key={finding}
                      source={`Evidence ${index + 1}`}
                    />
                  ))}
                  <Row source="Agent consensus" finding="remediate only after explicit approval" />
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold tracking-normal">
                  Approval-Gated Remediation
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  The system recommends a fix, but it does not execute the
                  risky action automatically.
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Proposed action: {scenario.rollback}
                </p>
              </div>
              <span
                className={`w-fit rounded px-3 py-1 text-sm font-semibold ${
                  approved
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {approved ? 'Approved' : 'Waiting approval'}
              </span>
            </div>
            <button
              className="mt-5 w-full rounded-md bg-blue-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
              onClick={() => setApproved(true)}
              type="button"
            >
              Approve simulated rollback
            </button>
          </section>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-6 sm:px-8 lg:grid-cols-[1fr_1fr_1fr] lg:px-10">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold tracking-normal">
            Incident Timeline
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            The agent workflow keeps a timeline so responders can explain what
            happened and what action was approved.
          </p>
          <div className="mt-5 grid gap-3">
            {scenario.timeline.map((item) => (
              <div
                className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
                key={item}
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold tracking-normal">
            Recovery Plan
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            The agents produce an ordered plan, not just a vague suggestion.
          </p>
          <div className="mt-5 grid gap-3">
            {scenario.recoveryPlan.map((item, index) => (
              <div
                className="flex gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                key={item}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-blue-700 text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold tracking-normal">
            Judge Scoring Fit
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            This section maps the prototype to the hackathon scoring lens, so
            the value is visible during the demo.
          </p>
          <div className="mt-5 grid gap-3">
            {judgeCriteria.map((item) => (
              <article
                className="rounded-md border border-slate-200 bg-slate-50 p-4"
                key={item.title}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-semibold">{item.title}</h3>
                  <span className="rounded bg-slate-900 px-2 py-1 text-xs font-semibold text-white">
                    {item.score}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-8 sm:px-8 lg:px-10">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold tracking-normal">
            Google-Aligned Architecture
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            In a real deployment, Pub/Sub would trigger the workflow, Cloud Run
            would host the backend agents, Gemini would help with reasoning,
            and Cloud Logging or BigQuery would provide evidence and incident
            memory.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {integrations.map((item) => (
              <div
                className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
                key={item}
              >
                {item}
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {architectureFlow.map((item, index) => (
              <div
                className="flex gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                key={item}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-900 text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-8 sm:px-8 lg:grid-cols-[1fr_1fr] lg:px-10">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold tracking-normal">
            Submission Readiness
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            This is an honest status checklist for the final Devpost
            submission.
          </p>
          <div className="mt-5 grid gap-3">
            {proofChecklist.map((item) => (
              <article
                className="rounded-md border border-slate-200 bg-slate-50 p-4"
                key={item.item}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-semibold">{item.item}</h3>
                  <span
                    className={`rounded px-2 py-1 text-xs font-semibold ${
                      item.status === 'Ready'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold tracking-normal">
            Safety Policies
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            The strongest part of the concept is that agents can act quickly
            while still respecting production safety.
          </p>
          <div className="mt-5 grid gap-3">
            {safetyPolicies.map((item) => (
              <div
                className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
                key={item}
              >
                {item}
              </div>
            ))}
          </div>
        </section>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-8 sm:px-8 lg:px-10">
        <section className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5">
          <p className="text-sm font-semibold uppercase tracking-normal text-slate-500">
            Video narration guide
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-normal">
            Use this wording while recording.
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            CloudOps Incident Commander is a multi-agent incident response
            prototype. It simulates a cloud service outage, assigns specialist
            agents to detect the issue, collect evidence, diagnose root cause,
            prepare a recovery plan, and wait for human approval before any
            risky production action. The goal is to reduce manual SRE triage
            time while keeping safety and accountability in the loop.
          </p>
        </section>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/5 p-3">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-1 text-lg font-semibold leading-6">{value}</p>
    </div>
  );
}

function Row({ source, finding }: { source: string; finding: string }) {
  return (
    <tr className="border-t border-slate-200">
      <td className="px-3 py-3 font-medium">{source}</td>
      <td className="px-3 py-3 text-slate-700">{finding}</td>
    </tr>
  );
}
