import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locale, Region } from "@/lib/i18n";

export type Msg = { id: string; role: "user" | "assistant"; content: string; error?: boolean };

type State = {
  messages: Msg[];
  locale: Locale;
  region: Region;
  streaming: boolean;
  setLocale: (l: Locale) => void;
  setRegion: (r: Region) => void;
  add: (m: Msg) => void;
  append: (id: string, text: string) => void;
  markError: (id: string, text: string) => void;
  setStreaming: (s: boolean) => void;
  reset: () => void;
};

export const useChat = create<State>()(
  persist(
    (set) => ({
      messages: [],
      locale: "en",
      region: "in",
      streaming: false,
      setLocale: (locale) => set({ locale }),
      setRegion: (region) => set({ region }),
      add: (m) => set((s) => ({ messages: [...s.messages, m] })),
      append: (id, text) =>
        set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, content: m.content + text } : m)) })),
      markError: (id, text) =>
        set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, content: text, error: true } : m)) })),
      setStreaming: (streaming) => set({ streaming }),
      reset: () => set({ messages: [] }),
    }),
    {
      name: "sutra-chat",
      skipHydration: true,
      partialize: (s) => ({ messages: s.messages, locale: s.locale, region: s.region }),
    },
  ),
);
