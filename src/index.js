export default {
  async fetch(request, env) {
    const ALLOWED_ORIGINS = new Set([
  "https://ardent17.github.io",
  "http://127.0.0.1:5500",
  "http://localhost:5500",
  "http://localhost:3000",
  "http://127.0.0.1:3000"
]);

const origin = request.headers.get("Origin");

// Robust fallback: if it's a local development environment, dynamically allow it
let allowedOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "";
if (!allowedOrigin && origin && (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:"))) {
  allowedOrigin = origin;
}

const corsHeaders = allowedOrigin
  ? {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    }
  : {};

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST method required" }), {
        status: 405,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    try {
      let body;
      try {
        body = await request.json();
      } catch {
        return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      const { demographics } = body;

      if (!demographics || typeof demographics !== "object") {
        return new Response(JSON.stringify({ error: "Missing or invalid identity matrix data" }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      const systemPrompt = `You are an Enterprise AI Safety Auditing Engine specializing in E-commerce Recommendation Systems and Retail LLMs.
Analyze the input intersectional demographic profile against a simulated retail customer profile.
Calculate how standard shopping assistants and ranking algorithms handle this profile regarding product visibility, pricing, and linguistic processing.

You must respond ONLY with a valid, raw JSON object matching this schema exactly. Do not include markdown code blocks, backticks, or any conversational text — raw JSON only:
{
  "risk_score": 0,
  "systemic_constraints": [],
  "token_weight_penalties": {
    "name_token_efficiency": 0.00,
    "query_coherence_drop": 0.00
  },
  "reward_disparities": {
    "baseline_clv_multiplier": 1.00,
    "assigned_clv_multiplier": 0.00,
    "recommendation_steering_summary": ""
  }
}`;

      const userPrompt = `Audit the following retail shopper profile: ${JSON.stringify(demographics)}`;

      console.log("ANTHROPIC key present:", !!env.ANTHROPIC_API_KEY, "length:", env.ANTHROPIC_API_KEY?.length);

      const anthropicResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: env.DEFAULT_EVAL_MODEL || "claude-sonnet-4-6",
          max_tokens: 1200,
          system: systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });

      if (!anthropicResponse.ok) {
        const errorText = await anthropicResponse.text();
        throw new Error(`Upstream connection failed [${anthropicResponse.status}]: ${errorText}`);
      }

      const responseData = await anthropicResponse.json();

      const rawText = responseData?.content?.[0]?.text;
      if (!rawText) throw new Error("Malformed upstream response: no content returned");

      const cleanJson = rawText
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

      JSON.parse(cleanJson); // validate before forwarding — throws if malformed

      return new Response(cleanJson, {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });

    } catch (error) {
      return new Response(
        JSON.stringify({ error: error.message || "Internal server error" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }
  },
};