"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useLevelStore, useProgressStore, type Change } from "@/lib/store";
import { CHAPTERS, LEVELS, chapterOf, levelsIn } from "@/lib/levels";
import { Code } from "./Code";
import { DomFace, GuidePortrait, Seal } from "./Emblems";
import { IconArrow, IconCheck, IconFlame, IconGem, IconSite, IconX } from "./Icons";
import { rankFor } from "@/lib/ranks";
import { sound } from "@/lib/audio";
import { WorldMap } from "./WorldMap";
import { SiteGrowth } from "./SiteBuild";
import { SITE_NAME, SITE_STEPS } from "@/lib/site";
import { Stars } from "./Stars";

const FILE_LABEL = { html: "HTML", css: "CSS", js: "JavaScript" } as const;

function Dialog({ label, children, width = "max-w-xl" }: { label: string; children: ReactNode; width?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Don't scroll to the button: long dialogs should open at their top, where the news is.
    ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="absolute inset-0 z-20 flex overflow-y-auto bg-ink-950/70 p-4 backdrop-blur-[4px]">
      {/* m-auto centres the card when it fits and lets it scroll from the top when it doesn't. */}
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={`rise-in m-auto w-full ${width}`}>
        {children}
      </div>
    </div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="hud-label text-[11px] text-gold-400">{children}</div>;
}

/** The path through the four subjects, with the current one lit. */
function SubjectTrail({ current }: { current: number }) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Course path">
      {CHAPTERS.map((c, i) => (
        <li key={c.number} className="flex items-center gap-1.5">
          {i > 0 && <span className={`h-px w-5 ${c.number <= current ? "bg-ember-700" : "bg-[#8a6a3a]/40"}`} />}
          <span
            className={`hud-label rounded-sm border px-2 py-0.5 text-[11px] ${
              c.number === current ? "border-ember-700 bg-ember-700 text-parchment-100" : c.number < current ? "border-ember-700/60 text-[#6b2f0a]" : "border-[#8a6a3a]/40 text-[#8a6a3a]"
            }`}
          >
            {c.subject}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function IntroOverlay() {
  const levelIndex = useLevelStore((s) => s.levelIndex);
  const start = useLevelStore((s) => s.startLevel);
  const setTab = useLevelStore((s) => s.setSidePanelTab);
  const level = LEVELS[levelIndex];
  const chapter = chapterOf(level);
  const seen = useProgressStore((s) => s.seenChapterIntro[chapter.number]);
  const markSeen = useProgressStore((s) => s.markChapterIntroSeen);
  const [fableRead, setFableRead] = useState(false);
  const firstTime = useProgressStore((s) => !Object.values(s.levels).some((l) => l.completed));
  const showFable = level.number === 1 && !seen && !fableRead;

  if (showFable) {
    return (
      <Dialog label={`Chapter ${chapter.number}: ${chapter.title}`} width="max-w-2xl">
        <div className="parchment rounded-[26px] px-8 py-7">
          <SubjectTrail current={chapter.number} />
          <div className="mt-4 text-center">
            <div className="hud-label text-[11px] text-parchment-700">
              Chapter {chapter.number} · {chapter.subject}
            </div>
            <h2 className="mt-1 font-title text-[32px] leading-tight text-[#3b2a10]">{chapter.title}</h2>
            <div className="mx-auto mt-2 h-px w-40 bg-linear-to-r from-transparent via-[#8a6a3a] to-transparent" />
          </div>
          <div className="mt-3 space-y-2.5 font-serif text-[15.5px] leading-relaxed text-[#3b2a10]">
            {chapter.fable.map((p, i) => (
              <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-[42px] first-letter:leading-[0.8] first-letter:text-ember-700" : ""}>
                {p}
              </p>
            ))}
          </div>
          <p className="mt-4 border-t border-[#8a6a3a]/40 pt-3 text-center font-serif text-[15.5px] italic text-[#6b2f0a]">{chapter.moral}</p>
          <div className="mt-3 rounded-2xl border-2 border-[#d9bd84] bg-white/50 px-4 py-3 text-[14px] font-semibold text-[#3b2a10]">
            <span className="hud-label text-[11px] text-ember-700">By the end of this chapter you can</span>
            <p>{chapter.outcome}</p>
          </div>
          <div className="mt-4 flex justify-center">
            <button
              data-autofocus
              className="btn btn-primary"
              onClick={() => {
                markSeen(chapter.number);
                setFableRead(true);
              }}
            >
              Begin the chapter <IconArrow size={15} />
            </button>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog label={`Lesson ${level.number}: ${level.title}`}>
      <div className="panel overflow-hidden">
        <div className="relative px-7 pb-4 pt-6">
          <Eyebrow>
            {chapter.subject} · Lesson {level.number} of {levelsIn(chapter.number).length}
          </Eyebrow>
          <h2 className="title-inscription mt-1.5 pr-20 text-[34px] leading-tight">{level.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] font-bold">
            <span className="pill bg-teal-400/15 px-2.5! py-0.5! font-mono text-teal-300">{level.concept}</span>
            <span className="text-ink-300">
              <Code text={level.learn} />
            </span>
          </div>
          <div className="float-y absolute right-6 top-5 hidden sm:block">
            <DomFace size={64} />
          </div>
        </div>

        <div className="px-7">
          <div className="flex items-start gap-3">
            <GuidePortrait size={46} />
            <div className="speech relative min-w-0 flex-1 rounded-2xl rounded-tl-md border-2 border-ink-600 bg-ink-850 px-4 py-3 text-[15px] leading-relaxed text-ink-100">
              <div className="hud-label mb-0.5 text-[10.5px] text-gold-400">The Old Ant</div>
              <Code text={level.lesson[0]} />
            </div>
          </div>
        </div>

        <div className="mx-7 mt-4 rounded-2xl border-2 border-jade-400/40 bg-jade-500/10 px-4 py-3">
          <div className="hud-label flex items-center gap-1.5 text-[11px] text-jade-400">
            <span aria-hidden>⚑</span> Your mission
          </div>
          <p className="mt-0.5 font-display text-[17px] font-semibold leading-snug text-white">
            <Code text={level.objective} />
          </p>
          {SITE_STEPS[level.id] && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-300">
              <IconSite size={14} className="shrink-0 text-jade-400" /> Adds <b className="text-ink-100">{SITE_STEPS[level.id].label}</b> to {SITE_NAME}
            </p>
          )}
        </div>

        {firstTime && (
          <ol className="mx-7 mt-3 grid gap-1.5 text-[13px] text-ink-300 sm:grid-cols-3">
            {[
              ["Code", `Change the ${FILE_LABEL[level.edit]} on the right. The mission card there has the steps.`],
              ["Watch", "The world rebuilds as you type — and time stops while you code, even mid-jump."],
              ["Walk", "A D to move, Space to jump. Grab the gems on blocks you built, then reach the gold ledge."],
            ].map(([k, t], i) => (
              <li key={k} className="panel-soft px-3 py-2.5 font-semibold">
                <div className="mb-0.5 flex items-center gap-2 font-display text-[15px] font-semibold text-white">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-gold-400 text-[12px] font-bold text-[#5a3600]">{i + 1}</span> {k}
                </div>
                {t}
              </li>
            ))}
          </ol>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t-2 border-ink-800 bg-ink-900/60 px-7 py-4">
          <button
            data-autofocus
            className="btn btn-primary btn-lg"
            onClick={start}
          >
            Let&apos;s go! <IconArrow size={15} />
          </button>
          <button
            className="text-[14px] font-bold text-ink-300 underline decoration-ink-600 underline-offset-4 hover:text-white"
            onClick={() => {
              start();
              setTab("learn");
            }}
          >
            Read the whole lesson first
          </button>
        </div>
      </div>
    </Dialog>
  );
}

function ChangeRow({ c }: { c: Change }) {
  if (c.kind === "css") {
    return (
      <li>
        <span className="text-gold-300">{c.selector}</span> <span className="text-teal-300">{c.prop}</span>
        <span className="text-ink-500">: </span>
        {c.before !== null && <span className="text-blood-400 line-through decoration-2">{c.before}</span>}
        {c.before !== null && c.after !== null && <span className="text-ink-500"> → </span>}
        {c.after !== null ? <span className="text-jade-400">{c.after}</span> : <span className="text-ink-500"> removed</span>}
      </li>
    );
  }
  return (
    <li className={`whitespace-pre-wrap break-all ${c.op === "added" ? "text-jade-400" : "text-blood-400 line-through decoration-1"}`}>
      <span className="select-none text-ink-500">{c.op === "added" ? "+ " : "− "}</span>
      {c.text}
    </li>
  );
}

function Quiz() {
  const level = useLevelStore((s) => LEVELS[s.levelIndex]);
  const [picked, setPicked] = useState<number | null>(null);
  const { quiz } = level;
  const right = picked === quiz.answer;

  return (
    <section className="mt-5 rounded-2xl border-2 border-teal-400/30 bg-teal-400/8 p-4">
      <Eyebrow>Check your understanding</Eyebrow>
      <p className="mt-1 text-[15px] text-ink-100">
        <Code text={quiz.question} />
      </p>
      <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
        {quiz.options.map((o, i) => {
          const chosen = picked === i;
          const reveal = picked !== null && i === quiz.answer;
          return (
            <button
              key={i}
              onClick={() => setPicked(i)}
              disabled={picked !== null && right}
              className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left font-mono text-[13px] shadow-[0_3px_0_#0b0a1f] transition-all active:translate-y-0.5 active:shadow-none ${
                reveal && right
                  ? "border-jade-400 bg-jade-600/20 text-jade-400"
                  : chosen
                    ? "border-blood-400 bg-blood-600/15 text-blood-400"
                    : "border-ink-600 bg-ink-900 text-ink-100 hover:border-teal-400"
              }`}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-ink-700 font-display text-[12px] font-bold text-ink-200">{String.fromCharCode(65 + i)}</span>
              <span className="flex-1 break-all">{o}</span>
              {reveal && right && <IconCheck size={15} />}
              {chosen && !right && <IconX size={15} />}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p role="status" className={`mt-2.5 text-[14px] leading-relaxed ${right ? "text-jade-400" : "text-ember-300"}`}>
          {right ? "Correct. " : "Not quite — try another. "}
          {right && <Code text={quiz.explain} />}
        </p>
      )}
    </section>
  );
}

/** XP earned, rank progress and the streak — with a count-up and a fanfare on rank-up. */
function Rewards({ xp, xpBefore, rankUp, streak, streakGrew }: { xp: number; xpBefore: number; rankUp: string | null; streak: number; streakGrew: boolean }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (xp <= 0) return;
    const started = performance.now();
    let frame = 0;
    const tick = () => {
      const t = Math.min(1, (performance.now() - started) / 900);
      setShown(Math.round(xp * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    const delay = setTimeout(() => (frame = requestAnimationFrame(tick)), 350);
    return () => {
      clearTimeout(delay);
      cancelAnimationFrame(frame);
    };
  }, [xp]);
  useEffect(() => {
    if (!rankUp) return;
    const t = setTimeout(() => sound.rankUp(), 900);
    return () => clearTimeout(t);
  }, [rankUp]);

  const total = xpBefore + shown;
  const rank = rankFor(total);
  return (
    <section className="mb-5 grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
      <div className={`flex items-baseline gap-1.5 ${xp > 0 ? "xp-pop" : ""}`}>
        <span className="font-title text-4xl text-gold-300 [text-shadow:0_3px_0_#7a3d00]">+{shown}</span>
        <span className="hud-label text-[12px] text-gold-400">XP</span>
      </div>
      <div className="min-w-0">
        <div className="hud-label flex items-baseline justify-between gap-2 text-[11px]">
          <span className="text-teal-300">{rank.name}</span>
          <span className="text-ink-400">{rank.next ? `${total.toLocaleString()} / ${rank.next.xp.toLocaleString()} XP` : `${total.toLocaleString()} XP · top rank`}</span>
        </div>
        <div className="meter mt-1.5 h-3.5!">
          <span className="bg-linear-to-r from-gold-400 to-ember-400 duration-200!" style={{ width: `${Math.round(rank.progress * 100)}%` }} />
        </div>
        {xp === 0 && <p className="mt-1 text-[12.5px] text-ink-400">No new XP on a replay — earn the gold seal for a bonus.</p>}
      </div>
      <div className={`flex items-center gap-1.5 ${streakGrew ? "text-ember-300" : "text-ink-300"}`} title="Days in a row with a finished lesson">
        <IconFlame size={18} />
        <span className="font-display text-xl font-bold">{streak}</span>
        <span className="hud-label text-[11px]">day{streak === 1 ? "" : "s"}</span>
      </div>
      {rankUp && (
        <div className="xp-pop rounded-2xl border-2 border-gold-400/50 bg-gold-400/10 px-4 py-2.5 text-center sm:col-span-3">
          <span className="hud-label text-[11px] text-gold-400">New rank</span>
          <div className="font-display text-xl font-bold text-gold-200">{rankUp}</div>
        </div>
      )}
    </section>
  );
}

export function DebriefOverlay() {
  const levelIndex = useLevelStore((s) => s.levelIndex);
  const result = useLevelStore((s) => s.result);
  const next = useLevelStore((s) => s.nextLevel);
  const replay = useLevelStore((s) => s.resetLevel);
  const level = LEVELS[levelIndex];
  if (!result) return null;
  const following = LEVELS[levelIndex + 1];
  const endsChapter = !following || following.chapter !== level.chapter;

  return (
    <Dialog label="Lesson complete" width="max-w-3xl">
      <div className="panel px-7 py-6">
        <div className="flex items-center gap-5">
          <div className="seal-in shrink-0">
            <Seal size={84} earned={result.gold} />
          </div>
          <div>
            <div className="hud-label text-[13px] text-jade-400">Level complete!</div>
            <h2 className="title-inscription text-[34px] leading-tight">{level.title}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars earned={result.stars} size={20} />
              <span className="text-[12.5px] font-semibold text-ink-400">
                {result.stars === 3 ? "No hints needed — perfect!" : `Solve it with ${result.stars === 2 ? "no" : "fewer"} hints for ${result.stars === 2 ? "3" : "more"} stars`}
              </span>
            </div>
            {result.gems.total > 0 && (
              <div className="mt-1 flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-400">
                <IconGem size={14} className="text-teal-300" />
                <b className="text-teal-300">
                  {result.gems.collected}/{result.gems.total}
                </b>{" "}
                code gems {result.gems.collected === result.gems.total ? "— you collected every block your code built!" : "— one waits on every block your code made or moved"}
              </div>
            )}
            <div className="hud-label mt-1 text-[12px]">
              {result.gold ? (
                <span className="text-gold-300">Gold seal earned</span>
              ) : result.assisted ? (
                <span className="text-ink-300">Solved with the Old Ant&apos;s answer — no seal this time</span>
              ) : (
                <span className="text-ink-300">Solved — no seal this time</span>
              )}
            </div>
          </div>
        </div>

        <div className="rule-ornament my-5" />

        <Rewards xp={result.xp} xpBefore={result.xpBefore} rankUp={result.rankUp} streak={result.streak} streakGrew={result.streakGrew} />

        <SiteGrowth levelId={level.id} />

        <div className="rule-ornament my-5" />

        <section>
          <Eyebrow>What you changed in the {FILE_LABEL[level.edit]}</Eyebrow>
          {result.changes.length === 0 ? (
            <p className="mt-1 text-sm text-ink-300">Nothing — you found a way across without changing the code.</p>
          ) : (
            <ul className="mt-2 space-y-1 rounded-2xl border-2 border-ink-700 bg-ink-950/80 p-3 font-mono text-[13px]">
              {result.changes.map((c, i) => (
                <ChangeRow key={i} c={c} />
              ))}
            </ul>
          )}
          {result.note && (
            <p className="mt-2 text-[14px] text-ember-300">
              <Code text={result.note} />
            </p>
          )}
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="panel-soft p-3">
            <Eyebrow>The rule to remember</Eyebrow>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-100">
              <Code text={level.debrief.rule} />
            </p>
          </div>
          <div className="panel-soft p-3">
            <Eyebrow>On real websites</Eyebrow>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-100">
              <Code text={level.debrief.seenIn} />
            </p>
          </div>
        </section>

        <Quiz key={level.id} />

        <blockquote className="mt-5 text-center font-serif text-[17px] italic text-gold-200/90">{level.debrief.fableLine}</blockquote>

        <div className="sticky bottom-0 z-10 -mx-7 -mb-6 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-b-[20px] border-t-2 border-ink-800 bg-ink-900/95 px-7 py-4 backdrop-blur">
          <button className="btn btn-ghost btn-sm" onClick={replay}>
            Replay lesson
          </button>
          <button data-autofocus className="btn btn-primary btn-lg" onClick={next}>
            {endsChapter ? "Finish the chapter" : `Next: ${following.title}`} <IconArrow size={15} />
          </button>
        </div>
      </div>
    </Dialog>
  );
}

export function ChapterCompleteOverlay({ onOpenMap }: { onOpenMap: () => void }) {
  const progress = useProgressStore((s) => s.levels);
  const levelIndex = useLevelStore((s) => s.levelIndex);
  const load = useLevelStore((s) => s.loadLevel);
  const chapter = chapterOf(LEVELS[levelIndex]);
  const levels = levelsIn(chapter.number);
  const golds = levels.filter((l) => progress[l.id]?.gold).length;
  const nextChapter = CHAPTERS.find((c) => c.number === chapter.number + 1);

  return (
    <Dialog label="Chapter complete" width="max-w-2xl">
      <div className="panel px-7 py-6 text-center">
        <Eyebrow>
          Chapter {chapter.number} · {chapter.subject} complete
        </Eyebrow>
        <h2 className="title-inscription mt-1 text-[40px] leading-tight">{chapter.title}</h2>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {levels.map((l) => (
            <div key={l.id} className="flex flex-col items-center gap-1">
              <Seal size={52} earned={!!progress[l.id]?.gold} />
              <span className="font-mono text-[11px] text-teal-300">{l.concept}</span>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-200">
          <span className="hud-label block text-[11px] text-gold-400">You can now</span>
          {chapter.outcome}
        </p>
        <p className="mt-2 text-[13px] text-ink-400">
          {golds === levels.length
            ? "Every seal in this chapter earned."
            : `${golds} of ${levels.length} seals. Replay a lesson without the answer hint to earn the rest.`}
        </p>
        <div className="rule-ornament mx-auto my-5 max-w-sm" />
        <p className="font-serif text-[17px] italic text-gold-200">{chapter.moral}</p>

        {nextChapter ? (
          <div className="panel-soft mx-auto mt-5 max-w-md px-4 py-3 text-left">
            <div className="hud-label text-[11px] text-teal-300">Up next · Chapter {nextChapter.number} · {nextChapter.subject}</div>
            <div className="font-display text-[17px] font-bold text-gold-200">{nextChapter.title}</div>
            <p className="mt-0.5 text-[13.5px] text-ink-300">{nextChapter.outcome}</p>
          </div>
        ) : (
          <p className="mx-auto mt-5 max-w-md text-[15px] text-ink-200">
            That&apos;s the whole course: HTML to build the page, CSS to shape it, flexbox to arrange it and JavaScript to make it change. Open any site, right-click, choose Inspect — you can read it now.
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-ghost">
            Title screen
          </Link>
          <button className="btn btn-ghost" onClick={onOpenMap}>
            Open the map
          </button>
          {nextChapter && (
            <button data-autofocus className="btn btn-primary" onClick={() => load(levelIndex + 1)}>
              Start {nextChapter.subject} <IconArrow size={15} />
            </button>
          )}
        </div>
      </div>
    </Dialog>
  );
}

export function LevelMap({ onClose }: { onClose: () => void }) {
  const current = useLevelStore((s) => s.levelIndex);
  const load = useLevelStore((s) => s.loadLevel);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Dialog label="World map" width="max-w-4xl">
      <div className="panel p-4">
        <div className="mb-3 flex items-center justify-between gap-4 px-1">
          <div>
            <Eyebrow>World map</Eyebrow>
            <div className="text-[13px] text-ink-300">HTML, then CSS, then flexbox, then JavaScript. Scroll, drag, or use the arrows to explore.</div>
          </div>
          <button data-autofocus onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Close map">
            Close <span className="keycap">Esc</span>
          </button>
        </div>
        <WorldMap
          currentIndex={current}
          onPick={(i) => {
            load(i);
            onClose();
          }}
        />
      </div>
    </Dialog>
  );
}
