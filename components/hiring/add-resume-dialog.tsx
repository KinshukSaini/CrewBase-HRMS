"use client";

import { FileUp, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { parseResume } from "@/lib/hiring-api";
import { addCandidate } from "@/lib/hiring-store";

export function AddResumeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Add a resume" description="Upload a PDF or Word file, or paste the text.">
      {open && <AddResumeForm onDone={onClose} />}
    </Dialog>
  );
}

function AddResumeForm({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file && text.trim().length < 80) return setError("Choose a file or paste at least a few lines of the resume.");
    setError(null);
    setBusy(true);
    try {
      const parsed = await parseResume(file ? { file } : { text });
      addCandidate({ name: parsed.name, profile: parsed.profile, text: parsed.text });
      toast(`${parsed.name} added`);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't read this resume.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} aria-label="Resume file" />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center gap-1 rounded-xl border border-dashed border-border px-4 py-6 text-center transition-colors duration-150 hover:bg-subtle"
        >
          <FileUp className="size-5 text-muted" />
          <span className="font-medium">{file ? file.name : "Choose a PDF, Word or text file"}</span>
          <span className="text-xs text-muted">Up to 5 MB. Scanned image PDFs aren&rsquo;t supported yet.</span>
        </button>
      </div>
      <Field label="Or paste the resume text">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} disabled={Boolean(file)} placeholder="Paste the full resume here" className="min-h-32" />
      </Field>
      <p className="text-xs text-muted">
        The text is sent to an AI service (Groq) once, to be condensed into skills and experience. Only use resumes you have permission to process.
      </p>
      {error && <p className="text-danger" role="alert">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onDone} disabled={busy}>Cancel</Button>
        <Button type="submit" disabled={busy}>
          {busy ? <><Loader2 className="size-4 animate-spin" /> Reading resume…</> : "Add resume"}
        </Button>
      </div>
    </form>
  );
}
