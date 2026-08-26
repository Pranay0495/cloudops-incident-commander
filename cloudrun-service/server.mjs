import http from 'node:http';

const port = Number(process.env.PORT || 8080);

const scenarios = {
  checkout: {
    service: 'checkout-api',
    severity: 'SEV-2',
    owner: 'Payments SRE',
    slo: '99.9% checkout success',
    signal: 'P95 latency 2.8s, 5xx rate 8.7%',
    hypothesis: 'retry-policy=v2 doubled payment-service calls under load',
    rollback: 'route 100% traffic back to checkout-api:v41',
    riskScore: 86,
    recoveryPlan: [
      'Freeze new checkout deployments',
      'Shift traffic from v42 to v41',
      'Watch 5xx rate and checkout completion for 15 minutes',
      'Open post-incident review with retry-policy owner',
    ],
  },
  search: {
    service: 'catalog-search',
    severity: 'SEV-3',
    owner: 'Search Platform',
    slo: 'P95 search under 700 ms',
    signal: 'query timeout rate 11.4%, CPU saturation 92%',
    hypothesis: 'index compaction collided with a high-traffic promotion window',
    rollback: 'pause compaction job and scale search workers to 12 replicas',
    riskScore: 71,
    recoveryPlan: [
      'Pause index compaction until traffic normalizes',
      'Scale search workers to 12 replicas',
      'Keep cache warm during scale-out',
      'Resume compaction under a low-traffic maintenance window',
    ],
  },
  billing: {
    service: 'billing-worker',
    severity: 'SEV-1',
    owner: 'Revenue Operations',
    slo: 'Invoice queue age under 10 min',
    signal: 'queue age 37 min, dead-letter messages 1,842',
    hypothesis: 'schema migration created incompatible invoice payloads',
    rollback: 'disable migration flag and replay clean messages from checkpoint',
    riskScore: 94,
    recoveryPlan: [
      'Disable invoice schema migration flag',
      'Snapshot dead-letter queue before replay',
      'Replay clean messages from the last known checkpoint',
      'Escalate affected enterprise accounts to support',
    ],
  },
};

function writeJson(res, status, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(status, {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
    'content-type': 'application/json; charset=utf-8',
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

async function summarizeWithGemini(incident) {
  if (!process.env.GEMINI_API_KEY) {
    return {
      model: 'deterministic-fallback',
      summary: `Likely root cause for ${incident.service}: ${incident.hypothesis}. Proposed guarded action: ${incident.rollback}.`,
    };
  }

  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const result = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
    contents: `Summarize this cloud incident for an SRE approval gate: ${JSON.stringify(incident)}`,
  });

  return {
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
    summary: result.text,
  };
}

async function route(req, res) {
  if (req.method === 'OPTIONS') {
    return writeJson(res, 204, {});
  }

  const url = new URL(req.url || '/', `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    return writeJson(res, 200, {
      ok: true,
      service: 'cloudops-incident-commander-api',
      runtime: 'cloud-run-ready',
    });
  }

  if (req.method === 'GET' && url.pathname === '/incidents') {
    return writeJson(res, 200, { incidents: Object.values(scenarios) });
  }

  if (req.method === 'POST' && url.pathname === '/pubsub') {
    const envelope = await readBody(req);
    const decoded = envelope?.message?.data
      ? JSON.parse(Buffer.from(envelope.message.data, 'base64').toString('utf8'))
      : envelope;
    const scenario = scenarios[decoded.scenario] || scenarios.checkout;
    const reasoning = await summarizeWithGemini(scenario);

    return writeJson(res, 200, {
      received: true,
      source: 'pubsub-compatible-http-push',
      incident: scenario,
      agents: ['Watchtower', 'Logsmith', 'Rootline', 'Safeguard', 'Comms'],
      governance: 'requires-human-approval',
      safetyPolicies: [
        'No automatic rollback when customer impact is high',
        'Require approval for data replay, traffic shift, or schema rollback',
        'Log every agent decision with evidence and confidence',
      ],
      reasoning,
    });
  }

  return writeJson(res, 404, { error: 'not_found' });
}

const server = http.createServer((req, res) => {
  route(req, res).catch((error) => {
    writeJson(res, 500, {
      error: 'internal_error',
      message: error instanceof Error ? error.message : String(error),
    });
  });
});

server.listen(port, () => {
  console.log(`cloudops incident commander api listening on ${port}`);
});
