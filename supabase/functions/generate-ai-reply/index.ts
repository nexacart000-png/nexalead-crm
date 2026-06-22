declare const Deno: {
  env: { get: (name: string) => string | undefined };
  serve: (handler: (request: Request) => Response | Promise<Response>) => void;
};

type LeadContext = {
  customer_name?: string;
  phone?: string;
  source?: string;
  status?: string;
  service_type?: string;
  pickup_location?: string;
  destination?: string;
  travel_date?: string;
  return_date?: string;
  passenger_count?: number;
  vehicle_type?: string;
  budget?: number;
  notes?: string;
  conversation_history?: Array<{ type?: string; message?: string; created_at?: string }>;
};

const actions: Record<string, string> = {
  first_reply: "Write the first response to this new lead.",
  whatsapp_reply: "Write a natural WhatsApp reply for the current lead situation.",
  call_script: "Write a short call script for the admin, including a greeting and only the necessary questions.",
  followup_message: "Write a polite follow-up message based on the lead status and conversation history.",
  quotation_message: "Write a quotation-style message using only prices and details explicitly present in the lead data.",
  review_request: "Write a warm Google review request for a customer whose trip is completed.",
  customer_question: "Reply directly to the customer's supplied question or message.",
};

function json(status: number, payload: Record<string, unknown>) {
  return new Response(JSON.stringify(payload), { status, headers: { "content-type": "application/json" } });
}

function outputText(response: Record<string, unknown>) {
  if (typeof response.output_text === "string") return response.output_text.trim();
  const output = Array.isArray(response.output) ? response.output : [];
  return output.flatMap((item) => {
    if (!item || typeof item !== "object" || !Array.isArray((item as { content?: unknown[] }).content)) return [];
    return (item as { content: Array<{ type?: string; text?: string }> }).content
      .filter((part) => part.type === "output_text" && typeof part.text === "string")
      .map((part) => part.text!.trim());
  }).filter(Boolean).join("\n").trim();
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return json(405, { success: false, reply: "", error: "Only POST requests are supported." });
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) return json(503, { success: false, reply: "", error: "TripPulse AI is not configured. Add the OPENAI_API_KEY Supabase secret." });

  let body: { action?: string; lead?: LeadContext; customer_question?: string };
  try { body = await request.json(); } catch { return json(400, { success: false, reply: "", error: "The request body is not valid JSON." }); }
  if (!body.action || !actions[body.action] || !body.lead) return json(400, { success: false, reply: "", error: "A valid action and lead are required." });
  if (body.action === "customer_question" && !body.customer_question?.trim()) return json(400, { success: false, reply: "", error: "Enter the customer's question before generating a reply." });

  const instructions = `You are TripPulse AI Assistant for an Indian travel lead management CRM.
Write one ready-to-send message only, unless the requested action is a call script.
Use natural Hinglish first. Use simple professional English when it fits the customer context better.
Keep the message short, human, respectful, and non-robotic.
Never invent a price, vehicle availability, booking confirmation, discount, payment status, or trip detail.
If necessary information is missing, ask only for that missing information.
Do not mention that you are AI. Do not add analysis, labels, alternatives, or quotation marks around the message.
For quotation requests, use only budget or quotation details explicitly supplied. If no confirmed price exists, ask the admin/customer to confirm it.
For review requests, include the review link only if it appears in the supplied data.`;

  try {
    const openAiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "authorization": `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: Deno.env.get("OPENAI_MODEL") || "gpt-5-mini",
        instructions,
        input: JSON.stringify({ task: actions[body.action], customer_question: body.customer_question || "", lead: body.lead }),
        max_output_tokens: 350,
      }),
      signal: AbortSignal.timeout(35000),
    });
    const result = await openAiResponse.json().catch(() => ({})) as Record<string, unknown>;
    if (!openAiResponse.ok) {
      const details = result.error && typeof result.error === "object" ? (result.error as { message?: string; code?: string }) : {};
      const lower = `${details.code || ""} ${details.message || ""}`.toLowerCase();
      let error = "TripPulse AI could not complete this model request. Please retry.";
      if (openAiResponse.status === 401) error = "The OpenAI API key is invalid or inactive. Update the OPENAI_API_KEY Supabase secret.";
      else if (openAiResponse.status === 429 && /quota|billing|credit/.test(lower)) error = "OpenAI billing or credits are unavailable. Check the OpenAI API billing account.";
      else if (openAiResponse.status === 429) error = "TripPulse AI is receiving too many requests. Wait briefly and retry.";
      else if (openAiResponse.status >= 500) error = "OpenAI is temporarily unavailable. Please retry shortly.";
      else if (/model/.test(lower)) error = "The configured OpenAI model is unavailable. Check the OPENAI_MODEL Supabase secret.";
      return json(openAiResponse.status, { success: false, reply: "", error });
    }
    const reply = outputText(result);
    if (!reply) return json(502, { success: false, reply: "", error: "OpenAI returned no message. Please retry." });
    return json(200, { success: true, reply });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return json(503, { success: false, reply: "", error: timedOut ? "TripPulse AI timed out. Please retry." : "TripPulse AI could not reach OpenAI. Check the network and retry." });
  }
});
