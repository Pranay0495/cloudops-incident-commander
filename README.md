# CloudOps Incident Commander

CloudOps Incident Commander is a hackathon prototype for an autonomous incident-response agent fleet. It demonstrates how specialist agents can monitor cloud signals, gather evidence, diagnose likely root cause, and prepare safe remediation while keeping production changes behind human approval.

## Hackathon Fit

- Event: All Things Agentic Hackathon
- Track target: Taskmaster
- Core idea: background multi-agent workflow for cloud incident response
- Google stack target: Gemini 3.5, Agent Development Kit, Cloud Run, Cloud Logging, Pub/Sub, BigQuery

## What the Demo Shows

1. Select a simulated cloud incident scenario.
2. Run specialist agents step by step.
3. Review the evidence ledger and incident hypothesis.
4. Review service owner, SLO target, business impact, risk score, and timeline.
5. Approve a simulated rollback only after the governance agent blocks automatic remediation.

## Why It Is Agentic

The prototype is designed around an incident-response workflow that normally
requires multiple humans and several tools. Each agent owns one job:

- Watchtower detects abnormal SLO and deploy signals.
- Logsmith gathers logs, traces, release metadata, and blast radius.
- Rootline compares hypotheses and selects the likely root cause.
- Safeguard applies safety policy and blocks risky action until approval.
- Comms drafts stakeholder updates and postmortem notes.

The important product choice is the approval gate: the agents reduce manual
triage work, but they do not execute high-risk production changes silently.

## Reproducible Testing

Requirements:

- Node.js 22.13 or newer
- npm

Run locally:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Expected result:

- The homepage loads as CloudOps Incident Commander.
- Scenario buttons switch between checkout, search, and billing incidents.
- Run next agent reveals additional agent steps.
- Approve simulated rollback changes the remediation state from waiting approval to approved.

Production build:

```bash
npm run build
```

Backend API check:

```bash
cd cloudrun-service
npm install
npm run check
npm start
```

Open:

```text
http://localhost:8080/health
```

## Architecture

The repo has two parts:

- The root app is the interactive incident-command UI used for the hosted demo.
- `cloudrun-service/` is the Google Cloud Run-ready incident API with Pub/Sub-style intake and optional Gemini reasoning.

Target architecture:

- Pub/Sub receives incident events.
- Cloud Run hosts the orchestrator and agent services.
- ADK coordinates specialist agents.
- Gemini 3.5 performs reasoning, summarization, and remediation drafting.
- Cloud Logging and traces provide incident evidence.
- BigQuery stores incident memory and postmortem history.
- A governance gate prevents risky production actions without human approval.

Safety controls:

- No automatic rollback when customer impact is high.
- Require approval for data replay, traffic shift, or schema rollback.
- Log every agent decision with evidence and confidence.
- Send customer-facing communication only after reviewer approval.

## Submission Status

The interactive demo is published at:

```text
https://cloudops-incident-commander.psk5412.chatgpt.site
```

Cloud Run deployment still needs a machine with Google Cloud CLI installed and a signed-in Google Cloud project. For the final hackathon video, show the Cloud Run service URL, Cloud Run dashboard/revision evidence, and one `/pubsub` response before submitting.
