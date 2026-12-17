"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CHAPTERS, LEVELS, levelsIn } from "@/lib/levels";
import { firstIncompleteIndex, useProgressStore } from "@/lib/store";
import { DomFace, GuidePortrait } from "./Emblems";
import { IconArrow, IconBolt, IconBook, IconCheck, IconFlame, IconGem, IconPencil, IconPlay, IconSite, IconStar, IconTrophy } from "./Icons";
import { LandingDemo } from "./LandingDemo";
import { SiteShowcase } from "./SiteBuild";
import { WorldMap } from "./WorldMap";
import { SUBJECT_COLOR as SUBJECT_RAIL } from "@/lib/theme";


function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <span className="section-eyebrow">{eyebrow}</span>
        <h2 className="text-stroke-title mt-3 text-[clamp(2rem,4vw,2.9rem)] leading-[1.02] text-ink-100">{title}</h2>
      </div>
      {children && <div className="pb-1.5 sm:text-right">{children}</div>}
    </div>
  );
}

export function TitleScreen() {
  const progress = useProgressStore((s) => s.levels);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    Promise.resolve(useProgressStore.persist.rehydrate()).then(() => setHydrated(true));
  }, []);

  // The section in view, lit up in the nav; and whether the page has scrolled at all.
  const [section, setSection] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const ids = ["how", "course", "build", "map"];
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      // The last section whose top has passed a line a third of the way down.
      const line = window.innerHeight / 3;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const completed = LEVELS.filter((l) => progress[l.id]?.completed).length;
  const started = hydrated && completed > 0;
  const next = firstIncompleteIndex(progress);

  return (
    <div className="blueprint relative min-h-screen overflow-x-clip text-ink-100">
      <header
        className={`sticky top-0 z-30 border-b-2 backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-200 ${
          scrolled ? "border-ink-700/80 bg-ink-900/90 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]" : "border-transparent bg-ink-900/40"
        }`}
      >
        <div className="mx-auto flex w-full max-w-295 items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <Link href="/" className="wiggle-hover flex items-center gap-2.5">
            <DomFace size={38} />
            <span className="title-inscription text-[26px] leading-none">DOMAIN</span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            {[
              ["#how", "How it plays"],
              ["#course", "Lessons"],
              ["#build", "Your website"],
              ["#map", "Map"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                aria-current={section === href.slice(1) ? "location" : undefined}
                className={`relative hidden rounded-xl px-3 py-2 font-display text-[15px] font-semibold transition-colors md:inline ${
                  section === href.slice(1) ? "bg-ink-800 text-white" : "text-ink-300 hover:bg-ink-800 hover:text-ink-100"
                }`}
              >
                {label}
                {section === href.slice(1) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold-400" aria-hidden />}
              </a>
            ))}
            <Link href="/play" className="btn btn-primary btn-sm ml-1">
              <IconPlay size={13} /> {started ? "Continue" : "Play free"}
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto w-full max-w-295 px-4 sm:px-8">
        {/* ——— Hero ——— */}
        <div className="grid items-center gap-12 pb-4 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:pt-16">
          <div className="min-w-0">
            <span className="section-eyebrow">
              <IconStar size={13} className="text-gold-300" /> A platformer made of real web pages
            </span>
            <h1 className="text-stroke-title mt-5 text-[clamp(2.9rem,7vw,5.2rem)] leading-[0.95] text-ink-100">
              Learn to build the web
              <span className="mt-1 block text-gold-300 [text-shadow:0_4px_0_#7a3d00]">by walking through it.</span>
            </h1>
            <p className="mt-6 max-w-[44ch] text-[18px] font-semibold leading-relaxed text-ink-300">
              Every level is a real web page turned into a 3D world. It starts broken — fix the <span className="text-jade-400">HTML</span>, <span className="text-teal-300">CSS</span> or{" "}
              <span className="text-grape-300">JavaScript</span>, and the ground rearranges under your feet.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/play" className="btn btn-primary btn-lg">
                {started ? (
                  <>
                    Continue: {LEVELS[next].title} <IconArrow size={18} />
                  </>
                ) : (
                  <>
                    <IconPlay size={16} /> Play lesson 1 — free
                  </>
                )}
              </Link>
              <a href="#course" className="btn btn-ghost btn-lg">
                See all 120 lessons
              </a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] font-bold text-ink-400">
              {["Free to play", "No sign-up", "First level in 2 minutes"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <IconCheck size={15} className="text-jade-400" /> {t}
                </li>
              ))}
            </ul>

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-3">
              {[
                { n: "120", label: "levels", color: "#58cc02", icon: <IconStar size={16} /> },
                { n: "4", label: "worlds", color: "#3fd2fa", icon: <IconGem size={16} /> },
                { n: "1", label: "real website", color: "#ffd23f", icon: <IconSite size={16} /> },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border-2 border-ink-700 bg-ink-850 px-4 py-3 shadow-[0_4px_0_#0b0a1f]">
                  <dt className="flex items-center gap-1.5 font-title text-[30px] leading-none" style={{ color: s.color }}>
                    {s.n} <span className="opacity-80">{s.icon}</span>
                  </dt>
                  <dd className="mt-1 text-[13px] font-extrabold text-ink-400">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative min-w-0">
            <div className="pointer-events-none absolute -top-12 right-6 z-10 hidden items-center gap-2 sm:flex">
              <span className="rise-in rounded-2xl rounded-br-sm bg-gold-300 px-3.5 py-2 font-display text-[15px] font-bold text-[#3b2600] shadow-[0_4px_0_#c98a00]">
                Try it — click a value!
              </span>
            </div>
            <LandingDemo />
          </div>
        </div>

        {/* ——— How it plays ——— */}
        <section id="how" className="framed scroll-mt-24">
          <SectionHead eyebrow="How it plays" title={<>Read. Code. <span className="text-jade-400">Walk.</span></>}>
            <p className="max-w-[40ch] text-[15px] font-semibold text-ink-400">Each level takes a few minutes. One idea, one broken page, one way across.</p>
          </SectionHead>
          <ol className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: <IconBook size={26} />,
                color: "#a356f5",
                title: "Read a bite-sized idea",
                body: "One concept per level, an annotated example, and five hints that say a little more each time you ask.",
              },
              {
                icon: <IconPencil size={26} />,
                color: "#1cb0f6",
                title: "Fix the broken page",
                body: "A bridge too short, a gate that won't open. Change the code — the real browser lays it out, and the world rebuilds from it.",
              },
              {
                icon: <IconArrow size={26} />,
                color: "#58cc02",
                title: "Walk to the goal",
                body: "If your code is right, the way opens. Reach the gold ledge to clear the level and grow your website.",
              },
            ].map((s, i) => (
              <li key={s.title} className="step-tile">
                <div className="flex items-center justify-between">
                  <span className="step-icon" style={{ background: s.color }}>
                    {s.icon}
                  </span>
                  <span className="font-title text-[44px] leading-none text-ink-700">{i + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-[21px] font-bold text-ink-100">{s.title}</h3>
                <p className="mt-1.5 text-[15px] font-semibold leading-snug text-ink-400">{s.body}</p>
              </li>
            ))}
          </ol>

          <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
            {[
              { icon: <IconBolt size={14} />, text: "Earn XP and climb 8 ranks", c: "text-gold-300 bg-gold-400/10 border-gold-400/30" },
              { icon: <IconFlame size={14} />, text: "Keep a daily streak", c: "text-ember-300 bg-ember-400/10 border-ember-400/30" },
              { icon: <IconTrophy size={14} />, text: "Collect gold seals", c: "text-gold-200 bg-gold-200/10 border-gold-200/25" },
              { icon: <IconSite size={14} />, text: "Grow a real website", c: "text-jade-400 bg-jade-400/10 border-jade-400/30" },
            ].map((r) => (
              <li key={r.text} className={`pill border-2 ${r.c}`}>
                {r.icon} {r.text}
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-5 max-w-[62ch] text-center text-[13.5px] font-semibold text-ink-500">
            Nothing about the code is simulated: each page is measured with <code className="code-chip">getBoundingClientRect</code>, so if the browser renders it, the world matches it.
          </p>
        </section>

        {/* ——— The course ——— */}
        <section id="course" className="framed scroll-mt-24">
          <SectionHead eyebrow="The course" title={<>Four worlds. <span className="text-gold-300">120 levels.</span></>}>
            {hydrated && completed > 0 && (
              <div className="pill border-2 border-jade-400/30 bg-jade-400/10 text-jade-400">
                <IconCheck size={14} /> {completed} of {LEVELS.length} cleared
              </div>
            )}
          </SectionHead>

          <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {CHAPTERS.map((c) => {
              const lessons = levelsIn(c.number);
              const done = hydrated ? lessons.filter((l) => progress[l.id]?.completed).length : 0;
              const rail = SUBJECT_RAIL[c.subject];
              return (
                <li key={c.number} className="chapter-card" style={{ ["--rail" as string]: rail }}>
                  <div className="relative flex items-start justify-between gap-2">
                    <span className="world-badge">{c.number}</span>
                    <span className="pill bg-ink-950/50 text-[12px]" style={{ color: rail }}>
                      {c.subject}
                    </span>
                  </div>
                  <div className="relative mt-4 text-[12px] font-extrabold uppercase tracking-wider text-ink-500">World {c.number}</div>
                  <h3 className="relative font-display text-[19px] font-bold leading-snug text-ink-100 xl:min-h-[2.75em]">{c.title}</h3>
                  <p className="mt-2 flex-1 text-[14px] font-semibold leading-snug text-ink-400">{c.outcome}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {lessons.slice(0, 4).map((l) => (
                      <code key={l.id} className="code-chip text-[11px]" title={l.concept}>
                        {l.concept.length > 20 ? `${l.concept.slice(0, 19)}…` : l.concept}
                      </code>
                    ))}
                    {lessons.length > 4 && <span className="self-center px-1 text-[12px] font-extrabold text-ink-500">+{lessons.length - 4}</span>}
                  </div>
                  <div className="mt-4 flex items-center gap-2.5">
                    <div className="meter flex-1">
                      <span style={{ width: `${(done / lessons.length) * 100}%`, background: rail }} />
                    </div>
                    <span className="font-display text-[13px] font-bold text-ink-300">
                      {done}/{lessons.length}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* ——— The website you build ——— */}
        <section id="build" className="framed scroll-mt-24">
          <SectionHead eyebrow="Your website" title={<>One site, <span className="text-jade-400">built by you.</span></>} />
          <div className="rounded-[28px] border-2 border-ink-700 bg-ink-850/70 p-5 shadow-[0_6px_0_#0b0a1f] sm:p-8">
            <SiteShowcase hydrated={hydrated} />
          </div>
        </section>

        {/* ——— The map ——— */}
        <section id="map" className="framed scroll-mt-24">
          <SectionHead eyebrow="World map" title={<>Every level, <span className="text-grape-300">one map.</span></>}>
            <div className="text-[14px] font-bold text-ink-400">{hydrated ? `${completed} of ${LEVELS.length} complete` : "Drag sideways, or use the arrows"}</div>
          </SectionHead>
          <WorldMap currentIndex={hydrated ? next : undefined} wheelPans={false} />
        </section>

        {/* ——— Close ——— */}
        <section className="cta-band mb-14 mt-18 grid gap-8 px-6 py-10 sm:px-10 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div className="flex items-start gap-4">
            <div className="float-y">
              <GuidePortrait size={64} />
            </div>
            <div>
              <div className="hud-label text-[12px] text-gold-300">The Old Ant says</div>
              <p className="mt-1 max-w-[40ch] font-display text-[22px] font-semibold leading-snug text-white">
                &ldquo;Nobody learns to build by watching. Write one line, see what it does, then write the next.&rdquo;
              </p>
            </div>
          </div>
          <div className="md:justify-self-end md:text-right">
            <Link href="/play" className="btn btn-yellow btn-lg nudge">
              {started ? "Continue the course" : "Start level 1"} <IconArrow size={18} />
            </Link>
            <p className="mt-3 text-[14px] font-bold text-white/70">Free, no account needed. Progress saves in this browser.</p>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink-800 py-6 text-[13px] font-semibold text-ink-500">
          <span className="flex items-center gap-2">
            <DomFace size={22} /> © {new Date().getFullYear()} Shreyas · All rights reserved
          </span>
          <span className="font-mono">the world is the document</span>
        </footer>
      </div>
    </div>
  );
}
