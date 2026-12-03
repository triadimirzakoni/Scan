"use client";

import { useEffect, useRef, useState } from "react";
import CursorSwarm from "@/components/CursorSwarm";

const PROPERHUB_URL = "https://properhub.vercel.app/";
const SEEN_KEY = "properhub-promo-seen";

type View = "none" | "modal" | "shrinking" | "dock";

/**
 * Promo PROPER Hub: popup "AI invasion" di kunjungan pertama, lalu mengecil
 * jadi kartu yang menetap di pojok kanan bawah setelah disilang.
 */
export default function ProperhubPromo() {
  const [view, setView] = useState<View>("none");
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    setView(seen ? "dock" : "modal");
  }, []);

  const minimize = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    setView("shrinking");
    window.setTimeout(() => setView("dock"), 420);
  };

  useEffect(() => {
    if (view !== "modal") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") minimize();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ctaRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [view]);

  if (view === "none") return null;

  if (view === "dock") {
    return (
      <div className="fixed bottom-28 right-3 z-30 animate-pop sm:right-5 2xl:bottom-5">
        <CursorSwarm count={10} scale={0.75} className="absolute -left-16 -top-20 h-[calc(100%+7rem)] w-[calc(100%+5rem)]" />
        <div className="animate-alarm relative rounded-2xl bg-gradient-to-r from-[#ff3b5c] via-[#c084fc] to-scan p-[2px]">
          <div className="w-56 overflow-hidden rounded-[14px] bg-ink sm:w-64">
            <button
              onClick={() => setView("modal")}
              className="flex w-full items-center gap-2 bg-[#ff3b5c] px-3 py-1.5 text-left text-[11px] font-extrabold uppercase tracking-wider text-ink"
            >
              <span className="animate-blink">⚠</span> AI Invasion Alert
            </button>
            <a href={PROPERHUB_URL} target="_blank" rel="noopener" className="block px-3 py-2.5 transition-colors hover:bg-white/5">
              <span className="block font-display text-sm font-bold text-paper-bright">Cobain PROPER Hub 🚀</span>
              <span className="mt-0.5 block text-xs text-paper-dim">Lebih lengkap &amp; canggih. Klik sebelum diambil alih →</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const shrinking = view === "shrinking";

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-colors duration-300 ${
        shrinking ? "pointer-events-none bg-transparent" : "bg-ink/85 backdrop-blur-md"
      }`}
      onClick={minimize}
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-title"
    >
      {!shrinking && <CursorSwarm count={34} labels className="absolute inset-0 h-full w-full" />}

      <div
        className={`relative w-full max-w-md transition-all duration-[420ms] ease-in ${
          shrinking ? "translate-x-[40vw] translate-y-[40vh] scale-[0.15] opacity-0" : "animate-pop"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="animate-alarm rounded-3xl bg-gradient-to-br from-[#ff3b5c] via-[#c084fc] to-scan p-[2px]">
          <div className="max-h-[88vh] overflow-y-auto rounded-[22px] bg-ink">
            <div className="hazard h-3" aria-hidden="true" />
            <button
              onClick={minimize}
              aria-label="Kecilkan promo"
              className="absolute right-3 top-6 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-paper-bright transition-colors hover:bg-white/20"
            >
              ✕
            </button>

            <div className="flex flex-col items-center gap-4 p-7 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ff3b5c]/60 bg-[#ff3b5c]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff8ea1]">
                <span className="animate-blink">●</span> Peringatan sistem
              </span>
              <h2 id="promo-title" className="glitch font-display text-3xl font-extrabold uppercase leading-none text-paper-bright sm:text-4xl">
                AI Invasion
                <br />
                Detected!
              </h2>
              <p className="text-sm leading-relaxed text-paper-dim">
                Tenang, pasukan kursor ini cuma mau ngajak kamu nyobain{" "}
                <b className="text-paper-bright">PROPER Hub</b>, yang lebih lengkap dan canggih. 👾
              </p>
              <ul className="w-full space-y-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left font-mono text-xs text-paper">
                <li>&gt; Smart Review: upload file, ditinjau AI 🧠</li>
                <li>&gt; Chat AI buat tanya-tanya seputar PROPER 💬</li>
                <li>&gt; Status perlawanan: <span className="text-[#ff8ea1]">sia-sia 😆</span></li>
              </ul>
              <a
                ref={ctaRef}
                href={PROPERHUB_URL}
                target="_blank"
                rel="noopener"
                onClick={minimize}
                className="w-full rounded-xl bg-gradient-to-r from-[#ff3b5c] to-[#c084fc] px-4 py-3.5 text-sm font-extrabold uppercase tracking-wide text-ink transition hover:brightness-110 active:scale-[0.98]"
              >
                Menyerah &amp; cobain PROPER Hub 🚀
              </a>
              <button onClick={minimize} className="text-xs text-paper-dim underline-offset-4 hover:underline">
                Nanti dulu, aku mau scan
              </button>
            </div>
            <div className="hazard h-3" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
