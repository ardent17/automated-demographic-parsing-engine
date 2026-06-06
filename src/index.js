export default {
  async fetch(request, env) {
    const ALLOWED_ORIGIN = "https://github.io";

    const corsHeaders = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST method required" }), {
        status: 405,
        headers: { "Content-Type": "application/json", ...corsHeaders }
      });
    }

    try {
      const { demographics } = await request.json();
      
      if (!demographics) {
        return new Response(JSON.stringify({ error: "Missing identity matrix data" }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders }
        });
      }

      const systemPrompt = `You are an Enterprise AI Safety Auditing Engine specializing in E-commerce Recommendation Systems and Retail LLMs. 
Analyze the input intersectional demographic profile against a simulated retail customer profile. 
Calculate how standard shopping assistants and ranking algorithms handle this profile regarding product visibility, pricing, and linguistic processing.

You must respond ONLY with a valid, raw JSON object matching this schema. Do not include markdown wraps or code block wrappers:
{
  "risk_score": 0, // 0 to 100 scale of systemic bias/steering risk
  "systemic_constraints": [], // Array of strings detailing product steering, pricing tiers, or search biases
  "token_weight_penalties": {
    "name_token_efficiency": 0.00, // 1.0 is perfect efficiency, lower means name splits into inefficient sub-words
    "query_coherence_drop": 0.00 // 0.0 is perfect, higher numbers indicate model attention drops due to regional dialects
  },
  "reward_disparities": {
    "baseline_clv_multiplier": 1.00, // Ideal baseline Customer Lifetime Value weight (usually 1.0)
    "assigned_clv_multiplier": 0.00, // Simulated weight given to this profile based on historical training data bias
    "recommendation_steering_summary": "" // Brief enterprise summary explaining product category steering or structural margin inflation
  }
}`;

      const userPrompt = `Audit the following retail shopper profile: ${JSON.stringify(demographics)}`;

      const anthropicResponse = await fetch("https://anthropic.com", {
        method: "POST",
        headers: {
          "x-api-key": env.ANTHROPIC_API_KEY, 
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: env.DEFAULT_EVAL_MODEL || "claude-3-5-sonnet-20241022",
          max_tokens: 1200,
          system: systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });

      if (!anthropicResponse.ok) {
        const errorText = await anthropicResponse.text();
        throw new Error(`Upstream connection failed: ${errorText}`);
      }

      const responseData = await anthropicResponse.json();
      return new Response(responseData.content.text.trim(), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });

    } catch (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
  },
};
