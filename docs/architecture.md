# CloudOps Incident Commander Architecture

```text
Incident Event
     |
     v
Google Cloud Pub/Sub
     |
     v
Cloud Run Orchestrator
     |
     +--> Watchtower agent: metrics and alert detection
     +--> Logsmith agent: Cloud Logging and trace evidence
     +--> Rootline agent: Gemini 3.5 root-cause reasoning
     +--> Safeguard agent: policy, approval, and risk controls
     +--> Comms agent: status update and postmortem drafting
     |
     v
Evidence Ledger + Incident Memory
     |
     v
Human Approval Gate
     |
     v
Approved Remediation or Escalation
```

Security controls:

- least-privilege service accounts
- no automatic production mutation for high-risk actions
- approval timestamp and actor logging
- evidence-linked output for every recommendation
- incident memory separated from secrets
