import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Fetching startup news using AI...");

    const today = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are a startup news curator. Generate 5 realistic and current startup/business news items for today (${today}). Each news item should be about Indian startups, venture capital, funding rounds, or startup ecosystem developments. Make them sound authentic and newsworthy.`
          },
          {
            role: "user",
            content: `Generate 5 current startup news headlines and brief descriptions for ${today}. Focus on Indian startup ecosystem, funding news, and business developments.`
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_news",
              description: "Generate startup news items",
              parameters: {
                type: "object",
                properties: {
                  news: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string", description: "News headline" },
                        description: { type: "string", description: "Brief description (2-3 sentences)" },
                        category: { type: "string", enum: ["Funding", "Startup", "Tech", "Policy", "Acquisition"] },
                        source: { type: "string", description: "Fictional but realistic source name" },
                        timeAgo: { type: "string", description: "Time ago like '2 hours ago', '30 minutes ago'" }
                      },
                      required: ["title", "description", "category", "source", "timeAgo"],
                      additionalProperties: false
                    }
                  }
                },
                required: ["news"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "generate_news" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        console.error("Rate limit exceeded");
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        console.error("Payment required");
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    console.log("AI response received");

    // Extract the tool call response
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      const newsData = JSON.parse(toolCall.function.arguments);
      console.log("Parsed news data:", newsData);
      return new Response(JSON.stringify(newsData), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error("Unexpected response format from AI");
  } catch (error) {
    console.error("Error in startup-news function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
