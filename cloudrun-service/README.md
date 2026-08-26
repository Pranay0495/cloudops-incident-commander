# Cloud Run Service

This folder contains the backend API intended for Google Cloud Run. It exposes:

- `GET /health` for Cloud Run health checks.
- `GET /incidents` for demo incident scenarios.
- `POST /pubsub` for Pub/Sub push-style incident events.

Run locally:

```bash
npm install
npm run check
npm start
```

Test locally:

```bash
curl http://localhost:8080/health
curl -X POST http://localhost:8080/pubsub ^
  -H "content-type: application/json" ^
  -d "{\"scenario\":\"checkout\"}"
```

Deploy to Cloud Run after installing and signing in to the Google Cloud CLI:

```bash
gcloud run deploy cloudops-incident-commander-api ^
  --source . ^
  --region asia-south1 ^
  --allow-unauthenticated
```

Optional Gemini reasoning:

```bash
gcloud run services update cloudops-incident-commander-api ^
  --region asia-south1 ^
  --set-env-vars GEMINI_API_KEY=YOUR_KEY,GEMINI_MODEL=gemini-3.5-flash
```

For the hackathon video, show the Cloud Run service URL, Cloud Run revision page, and one `/pubsub` response.
