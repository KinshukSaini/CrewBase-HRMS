"use client";

import type { Candidate, ChatReply, ChatTurn, Profile } from "./hiring-types";

async function read<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !payload) throw new Error(payload?.error ?? "Something went wrong. Please try again.");
  return payload;
}

export type ParsedResume = { name: string; profile: Profile; text: string };

export async function parseResume(input: { file: File } | { text: string }): Promise<ParsedResume> {
  if ("file" in input) {
    const form = new FormData();
    form.append("file", input.file);
    return read<ParsedResume>(await fetch("/api/hiring/parse", { method: "POST", body: form }));
  }
  return read<ParsedResume>(
    await fetch("/api/hiring/parse", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: input.text }) }),
  );
}

export async function askAssistant(messages: ChatTurn[], candidates: Candidate[]): Promise<ChatReply> {
  return read<ChatReply>(
    await fetch("/api/hiring/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages, profiles: candidates.map((c) => ({ id: c.id, profile: c.profile })) }),
    }),
  );
}
