import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { ArrowUp, Square, Plus, Languages, Globe2, Sparkles } from "lucide-react";
import { useChat, type Msg } from "@/stores/chat";
import { DICTS, LOCALES, REGIONS, RTL, type Locale, type Region } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sutra — Multilingual streaming AI assistant" },
      { name: "description", content: "Chat with an AI that streams answers in English, Hindi, Spanish or Arabic, tuned to your region." },
      { property: "og:title", content: "Sutra — Multilingual streaming AI assistant" },
      { property: "og:description", content: "Streaming AI answers in your language and region." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const MAX = 4000;
const uid = () => crypto.randomUUID();

function Index() {
  const { messages, locale, region, streaming, setLocale, setRegion, add, append, markError, setStreaming, reset } =
    useChat();
  const t = DICTS[locale];
  const dir = RTL.has(locale) ? "rtl" : "ltr";
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { register, handleSubmit, reset: resetForm, setValue, formState } = useForm<{ prompt: string }>({
    defaultValues: { prompt: "" },
  });

  useEffect(() => {
    void useChat.persist.rehydrate();
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [messages, reduce]);

  async function send(prompt: string) {
    const text = prompt.trim();
    if (!text || streaming) return;
    const history = [...useChat.getState().messages.filter((m) => !m.error), { role: "user" as const, content: text }]
      .slice(-20)
      .map(({ role, content }) => ({ role, content }));
    add({ id: uid(), role: "user", content: text });
    const id = uid();
    add({ id, role: "assistant", content: "" });
    resetForm();
    setStreaming(true);
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, locale, region }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        append(id, dec.decode(value, { stream: true }));
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) markError(id, t.error);
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void handleSubmit((v) => send(v.prompt))();
    }
  };
  const err = formState.errors.prompt?.message;

  return (
    <div dir={dir} className="flex min-h-dvh flex-col bg-background text-foreground">
      <a href="#composer" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to message box
      </a>
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl leading-none">
              Sutra<span className="text-primary">.</span>
            </h1>
            <p className="truncate text-xs text-muted-foreground">{t.tagline}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Picker icon={<Languages className="size-4" />} label={t.language} value={locale}
              onChange={(v) => setLocale(v as Locale)}
              options={LOCALES.map((l) => ({ value: l, label: DICTS[l].langName }))} />
            <Picker icon={<Globe2 className="size-4" />} label={t.region} value={region}
              onChange={(v) => setRegion(v as Region)}
              options={REGIONS.map((r) => ({ value: r, label: t.regions[r] }))} />
            <button type="button" onClick={() => { abortRef.current?.abort(); reset(); }}
              className="inline-flex size-9 items-center justify-center rounded-full border border-border hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={t.newChat} title={t.newChat}>
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-40 pt-6">
        {messages.length === 0 ? (
          <motion.section initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="mt-16 text-center">
            <Sparkles className="mx-auto size-8 text-primary" aria-hidden />
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">{t.empty}</h2>
            <ul className="mt-10 grid gap-3 sm:grid-cols-3">
              {t.suggestions.map((s, i) => (
                <motion.li key={s} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}>
                  <button type="button" onClick={() => void send(s)}
                    className="h-full w-full rounded-2xl border border-border bg-card p-4 text-start text-sm shadow-soft transition hover:-translate-y-0.5 hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                    {s}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        ) : (
          <ol aria-live="polite" aria-busy={streaming} className="space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <Bubble key={m.id} m={m} t={t} reduce={!!reduce} />
              ))}
            </AnimatePresence>
          </ol>
        )}
        <div ref={endRef} />
      </main>

      <div className="fixed inset-x-0 bottom-0 bg-linear-to-t from-background via-background to-transparent pt-8">
        <form id="composer" onSubmit={handleSubmit((v) => send(v.prompt))} className="mx-auto max-w-3xl px-4 pb-5">
          <div className="flex items-end gap-2 rounded-3xl border border-border bg-card p-2 shadow-lift focus-within:border-primary">
            <label htmlFor="prompt" className="sr-only">{t.placeholder}</label>
            <textarea id="prompt" rows={1} placeholder={t.placeholder} onKeyDown={onKey}
              aria-invalid={!!err} aria-describedby={err ? "prompt-err" : undefined}
              className="max-h-48 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-base outline-hidden placeholder:text-muted-foreground field-sizing-content"
              {...register("prompt", {
                validate: (v) => (v.trim() ? true : t.required),
                maxLength: { value: MAX, message: t.tooLong },
              })}
              onInput={(e) => setValue("prompt", e.currentTarget.value)} />
            {streaming ? (
              <button type="button" onClick={() => abortRef.current?.abort()} aria-label={t.stop}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background focus-visible:outline-2 focus-visible:outline-ring">
                <Square className="size-4 fill-current" />
              </button>
            ) : (
              <button type="submit" aria-label={t.send}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-ring">
                <ArrowUp className="size-5" />
              </button>
            )}
          </div>
          {err && <p id="prompt-err" role="alert" className="mt-2 px-3 text-sm text-destructive">{err}</p>}
        </form>
      </div>
    </div>
  );
}

function Bubble({ m, t, reduce }: { m: Msg; t: (typeof DICTS)[Locale]; reduce: boolean }) {
  const user = m.role === "user";
  return (
    <motion.li layout={!reduce} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }} className={user ? "flex justify-end" : "flex justify-start"}>
      <div className={user
        ? "max-w-[85%] rounded-3xl rounded-ee-md bg-primary px-4 py-3 text-primary-foreground"
        : "max-w-full min-w-0"}>
        <span className="sr-only">{user ? t.you : t.assistant}: </span>
        {user ? (
          <p className="whitespace-pre-wrap">{m.content}</p>
        ) : m.content ? (
          <div className={`prose-sutra ${m.error ? "text-destructive" : ""}`}>
            <ReactMarkdown>{m.content}</ReactMarkdown>
          </div>
        ) : (
          <p className="flex items-center gap-2 text-muted-foreground">
            <span className="size-2 animate-pulse rounded-full bg-primary" aria-hidden />
            {t.thinking}
          </p>
        )}
      </div>
    </motion.li>
  );
}

function Picker({ icon, label, value, onChange, options }: {
  icon: React.ReactNode; label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm focus-within:outline-2 focus-within:outline-ring hover:bg-accent">
      <span aria-hidden className="text-muted-foreground">{icon}</span>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pe-1 outline-hidden">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
