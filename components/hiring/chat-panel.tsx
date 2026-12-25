"use client";

import { Send, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { askAssistant } from "@/lib/hiring-api";
import { maskNames, unmaskTags } from "@/lib/hiring-mask";
import type { Candidate, RankedCandidate } from "@/lib/hiring-types";
import { cn } from "@/lib/utils";
import { ShortlistCard } from "./shortlist-card";

type Message = { id: number; role: "user" | "assistant"; text: string; masked: string; ranked?: RankedCandidate[]; error?: boolean };

const SUGGESTIONS = [
  "Backend engineer with 3+ years of Node.js and some AWS experience",
  "Frontend engineer who knows React and TypeScript",
  "Who has led a team?",
];

export function ChatPanel({ candidates, onRanked, onOpen }: { candidates: Candidate[]; onRanked: (r: RankedCandidate[]) => void; onOpen: (id: string) => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);

  async function send(raw: string) {
    const question = raw.trim();
    if (!question || busy) return;
    const masked = maskNames(question, candidates);
    const next: Message[] = [...messages, { id: messages.length, role: "user", text: question, masked }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const history = next.filter((m) => !m.error).map((m) => ({ role: m.role, content: m.masked }));
      const reply = await askAssistant(history, candidates);
      const shown = reply.ranked.filter((r) => candidates.some((c) => c.id === r.id));
      if (shown.length) onRanked(shown);
      setMessages((m) => [...m, { id: m.length, role: "assistant", text: unmaskTags(reply.answer, candidates), masked: reply.answer, ranked: shown }]);
    } catch (e) {
      setMessages((m) => [...m, { id: m.length, role: "assistant", text: e instanceof Error ? e.message : "Something went wrong.", masked: "", error: true }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex flex-col">
      <div className="h-112 space-y-4 overflow-y-auto p-5 lg:h-144" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary"><Sparkles className="size-5" /></span>
            <p className="mt-3 font-medium">Describe the role you&rsquo;re hiring for</p>
            <p className="mt-1 max-w-sm text-muted">Say what the person must do and how much experience they need. The assistant ranks your {candidates.length} candidates and shows its evidence.</p>
            <div className="mt-4 flex max-w-md flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border border-border px-3 py-1.5 text-xs transition-colors duration-150 hover:bg-subtle">{s}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={cn("flex", m.role === "user" && "justify-end")}>
            <div className={cn("max-w-full space-y-3", m.role === "user" ? "max-w-md rounded-xl bg-primary px-4 py-2.5 text-primary-foreground" : "w-full")}>
              <p className={cn("whitespace-pre-wrap", m.error && "rounded-lg bg-danger-soft px-3 py-2 text-danger")}>{m.text}</p>
              {m.ranked?.map((r, i) => {
                const c = candidates.find((x) => x.id === r.id);
                return c ? <ShortlistCard key={r.id} rank={i + 1} candidate={c} item={r} onOpen={() => onOpen(c.id)} /> : null;
              })}
            </div>
          </div>
        ))}
        {busy && <p className="animate-pulse text-muted">Reading {candidates.length} candidate profiles…</p>}
        <div ref={endRef} />
      </div>

      <form data-tour="hiring" onSubmit={(e) => { e.preventDefault(); void send(input); }} className="border-t border-border p-3">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={messages.length ? "Ask a follow-up, e.g. compare the top two" : "e.g. Backend engineer, 3+ years Node.js, AWS"}
            aria-label="Message the hiring assistant"
            maxLength={1000}
            className="h-9 flex-1 rounded-lg border border-border bg-surface px-3 text-sm placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
          <Button type="submit" disabled={busy || !input.trim()} aria-label="Send"><Send className="size-4" /></Button>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <ShieldCheck className="size-3.5 shrink-0" /> Names are hidden from the AI. It suggests, you decide.
        </p>
      </form>
    </Card>
  );
}
