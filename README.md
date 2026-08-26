# CloudOps Incident Commander

CloudOps Incident Commander is a hackathon prototype for an autonomous incident-response agent fleet. It demonstrates how specialist agents can monitor cloud signals, gather evidence, diagnose likely root cause, and prepare safe remediation while keeping production changes behind human approval.

## Hackathon Fit

- Event: All Things Agentic Hackathon
- Track target: Taskmaster
- Core idea: background multi-agent workflow for cloud incident response
- Google stack target: Gemini 3.5, Agent Development Kit, Cloud Run, Cloud Logging, Pub/Sub, BigQuery

## Live Demo

Hosted demo:

```text
https://cloudops-incident-commander.psk5412.chatgpt.site
```

## What the Demo Shows

1. Select a simulated cloud incident scenario.
2. Run specialist agents step by step.
3. Review the evidence ledger and incident hypothesis.
4. Approve a simulated rollback only after the governance agent blocks automatic remediation.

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

## Architecture

The prototype is a front-end demonstration of the final target architecture:

- Pub/Sub receives incident events.
- Cloud Run hosts the orchestrator and agent services.
- ADK coordinates specialist agents.
- Gemini 3.5 performs reasoning, summarization, and remediation drafting.
- Cloud Logging and traces provide incident evidence.
- BigQuery stores incident memory and postmortem history.
- A governance gate prevents risky production actions without human approval.

## Submission Status

This repo is a working demo shell. Before final submission, connect live or recorded Google Cloud evidence, add Gemini-backed reasoning calls, upload screenshots, and record the demo video.
