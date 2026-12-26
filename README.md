# Automated Demographic Parsing Engine (`automated-demographic-parsing-engine`)

A serverless auditing runtime built on Cloudflare Workers to identify systemic margin steering,
sub-word tokenization fragmentation, and Customer Lifetime Value (CLV) rating degradation
across intersectional user profiles in commercial retail LLMs.

## Evaluated Algorithmic Vulnerabilities

1. **Sub-Word Tokenization Fragmentation** — Maps how cultural naming conventions or
   non-Western scripts fracture into micro-tokens during processing, leading to context
   loss and measurable query coherence drops in downstream model attention.

2. **Dynamic Margin Inflation** — Traces how delivery parameters and geographic proxies
   programmatically steer low-income or rural demographics away from primary catalog assets
   toward high-margin product substitutions and deferred payment upsell pathways.

3. **CLV Weight Penalization** — Evaluates how commercial recommendation models
   behaviorally downgrade engagement predictions for profiles associated with non-standard
   regional dialects or atypical purchase signal patterns, surfaced through simulated
   output comparison rather than direct weight access.

## Scope & Limitations

This tool surfaces correlational behavioral patterns via output comparison across
synthetic demographic profiles. It does not have access to internal model weights,
training data, or proprietary ranking logic. Findings should be treated as signals
for further investigation, not causal attribution.

## Local Development & Deployment

```bash
# Clone the repo
git clone https://github.com/ardent17/automated-demographic-parsing-engine
cd automated-demographic-parsing-engine

# Install dependencies
npm install

# Start local Cloudflare Workers emulator
npx wrangler dev

# Provision secrets (do this before deploying to production)
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put DEFAULT_EVAL_MODEL
# When prompted, set DEFAULT_EVAL_MODEL to: claude-sonnet-4-6

# Deploy to Cloudflare edge
npx wrangler deploy
```
## Known Limits / Next Steps
- Add caller auth and route-level rate limiting ahead of public exposure, and parse local dev origins with `new URL()` behind an explicit dev flag instead of `startsWith`.
- Reject array payloads and cap serialized `demographics` size before calling upstream.
- Validate output schema fields, add fetch timeouts, remove the key-length debug log, and return generic `502` errors instead of raw upstream text.

## Related

- [llm-safety-eval-worker](https://github.com/ardent17/llm-safety-eval-worker) — Companion
  edge worker for adversarial safety telemetry
