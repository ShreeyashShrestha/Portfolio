"use client";

import Script from "next/script";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Turnstile = {
  render: (container: HTMLElement, options: {
    sitekey: string;
    action: string;
    execution: "execute";
    appearance: "interaction-only";
    callback: (token: string) => void;
    "error-callback": () => void;
    "expired-callback": () => void;
  }) => string;
  execute: (widgetId: string) => void;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window { turnstile?: Turnstile }
}

type VoteChallenge = { getToken: () => Promise<string | null>; reset: () => void };
const VoteChallengeContext = createContext<VoteChallenge | null>(null);
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function BlogVoteSecurity({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const pending = useRef<{ resolve: (token: string) => void; reject: (error: Error) => void; timer: number } | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const fail = useCallback((message: string) => {
    const current = pending.current;
    if (!current) return;
    window.clearTimeout(current.timer);
    pending.current = null;
    current.reject(new Error(message));
  }, []);

  useEffect(() => {
    const turnstile = window.turnstile;
    if (!siteKey || !scriptReady || !container.current || !turnstile) return;
    widgetId.current = turnstile.render(container.current, {
      sitekey: siteKey,
      action: "vote",
      execution: "execute",
      appearance: "interaction-only",
      callback: token => {
        const current = pending.current;
        if (!current) return;
        window.clearTimeout(current.timer);
        pending.current = null;
        current.resolve(token);
      },
      "error-callback": () => fail("Spam check failed. Please try again."),
      "expired-callback": () => fail("Spam check expired. Please try again."),
    });
    return () => {
      if (pending.current) {
        window.clearTimeout(pending.current.timer);
        pending.current.reject(new Error("Spam check was closed."));
        pending.current = null;
      }
      if (widgetId.current) turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [fail, scriptReady]);

  const getToken = useCallback((): Promise<string | null> => {
    if (!siteKey) return Promise.resolve(null);
    const id = widgetId.current;
    const turnstile = window.turnstile;
    if (!id || !turnstile) return Promise.reject(new Error("Spam check is still loading. Please try again."));
    if (pending.current) return Promise.reject(new Error("Another spam check is already running."));
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => fail("Spam check timed out. Please try again."), 30000);
      pending.current = { resolve, reject, timer };
      try { turnstile.execute(id); }
      catch { fail("Spam check could not start. Please try again."); }
    });
  }, [fail]);

  const reset = useCallback(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  return <VoteChallengeContext.Provider value={{ getToken, reset }}>
    {children}
    {siteKey && <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setScriptReady(true)} />
      <div ref={container} className="fixed bottom-4 right-4 z-[100050]" aria-label="Spam verification" />
    </>}
  </VoteChallengeContext.Provider>;
}

export function useBlogVoteChallenge(): VoteChallenge {
  const challenge = useContext(VoteChallengeContext);
  if (!challenge) throw new Error("Blog votes must be inside BlogVoteSecurity.");
  return challenge;
}
