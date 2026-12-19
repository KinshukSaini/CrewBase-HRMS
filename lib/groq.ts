// Server-only. Calls Groq's OpenAI-compatible chat API and returns JSON that matches a strict schema.
// The API key stays on the server (GROQ_API_KEY) and is never sent to the browser or logged.
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
export const GROQ_MODEL = "openai/gpt-oss-20b";

export class GroqError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Message = { role: "system" | "user" | "assistant"; content: string };

export async function groqJson(opts: {
  messages: Message[];
  schemaName: string;
  schema: Record<string, unknown>;
  maxTokens: number;
}): Promise<unknown> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) throw new GroqError(503, "The AI assistant isn't set up yet: GROQ_API_KEY is missing on the server.");

  const send = (withReasoningEffort: boolean) =>
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: opts.messages,
        temperature: 0.2,
        max_completion_tokens: opts.maxTokens,
        ...(withReasoningEffort ? { reasoning_effort: "low" } : {}),
        response_format: { type: "json_schema", json_schema: { name: opts.schemaName, strict: true, schema: opts.schema } },
      }),
      signal: AbortSignal.timeout(25_000),
    });

  let res: Response;
  try {
    res = await send(true);
    // Keep working if the model rejects the reasoning_effort option.
    if (res.status === 400 && /reasoning/i.test(await res.clone().text())) res = await send(false);
  } catch {
    throw new GroqError(504, "The AI service took too long to answer. Please try again.");
  }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new GroqError(502, "The AI service rejected the server's API key.");
    if (res.status === 429) throw new GroqError(429, "The free AI limit was reached for now. Wait a minute and try again.");
    if (res.status === 413) throw new GroqError(413, "That is too much text for the AI to read at once.");
    throw new GroqError(502, "The AI service had a problem. Please try again.");
  }

  const data = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null;
  try {
    return JSON.parse(data?.choices?.[0]?.message?.content ?? "");
  } catch {
    throw new GroqError(502, "The AI returned an answer in an unexpected format. Please try again.");
  }
}
