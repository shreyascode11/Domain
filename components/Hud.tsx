"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { starsFor, useLevelStore, useProgressStore } from "@/lib/store";
import { Stars } from "./Stars";
import { HINT_RUNGS, LEVELS, chapterOf, levelsIn } from "@/lib/levels";
import { Code } from "./Code";
import { GuidePortrait } from "./Emblems";
import { IconCube, IconGem, IconLayers, IconReset, IconRespawn, IconSide } from "./Icons";
import { SUBJECT_COLOR } from "@/lib/theme";

/** After a mouse click, hand focus back so the keyboard drives the player. */
function clicked(action: () => void) {
  return (e: MouseEvent<HTMLButtonElement>) => {
    action();
    if (e.detail > 0) e.currentTarget.blur();
  };
}

const FILE_LABEL = { html: "HTML", css: "CSS", js: "JavaScript" } as const;

function GuideBubble() {
  const phase = useLevelStore((s) => s.phase);
  const falls = useLevelStore((s) => s.falls);
  const hintRung = useLevelStore((s) => s.hintRung);
  const dismissed = useLevelStore((s) => s.guideDismissed);
  const dismiss = useLevelStore((s) => s.dismissGuide);
  const reveal = useLevelStore((s) => s.revealHint);
  const setTab = useLevelStore((s) => s.setSidePanelTab);
  const levelIndex = useLevelStore((s) => s.levelIndex);
  const loadToken = useLevelStore((s) => s.levelLoadToken);
  const attemptKey = `${loadToken}:${phase}`;
  const [stuckKey, setStuckKey] = useState<string | null>(null);
  const [showingRung, setShowingRung] = useState<number | null>(null);
  const stuckForAWhile = stuckKey === attemptKey;
  const level = LEVELS[levelIndex];

  useEffect(() => {
    if (phase !== "playing") return;
    const t = setTimeout(() => setStuckKey(attemptKey), 40_000);
    return () => clearTimeout(t);
  }, [phase, attemptKey]);

  if (phase !== "playing") return null;

  const rung = showingRung !== null && showingRung < hintRung ? showingRung : null;
  const offer = !dismissed && hintRung === 0 && (falls >= 2 || stuckForAWhile);
  if (rung === null && !offer) return null;

  return (
    <div role="status" className="rise-in pointer-events-auto absolute bottom-16 left-1/2 z-10 w-[min(460px,92%)] -translate-x-1/2">
      <div className="panel flex gap-3 px-4 py-3">
        <GuidePortrait size={44} />
        <div className="min-w-0 flex-1 text-[14px] leading-snug text-ink-100">
          <div className="hud-label text-[11px] text-gold-400">The Old Ant{rung !== null ? ` · ${HINT_RUNGS[rung]}` : ""}</div>
          {rung !== null ? (
            <Code text={level.hints[rung]} />
          ) : (
            <>
              {falls >= 2 ? "Jumping harder won't help — the page itself has to change. " : ""}
              The world only changes when the {FILE_LABEL[level.edit]} does. Want a nudge?
            </>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {rung !== null ? (
              <>
                <button
                  onClick={clicked(() => {
                    setTab(level.edit);
                    setShowingRung(null);
                  })}
                  className="btn btn-ghost btn-sm"
                >
                  More hints by your code
                </button>
                <button onClick={clicked(() => setShowingRung(null))} className="btn btn-sm text-ink-300 hover:text-ink-100">
                  Close
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={clicked(() => {
                    setShowingRung(0);
                    reveal();
                  })}
                  className="btn btn-primary btn-sm"
                >
                  Give me a hint
                </button>
                <button onClick={clicked(dismiss)} className="btn btn-sm text-ink-300 hover:text-ink-100">
                  Not yet
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The moment you land on the goal, before the debrief opens. */
function LevelClear() {
  const celebrating = useLevelStore((s) => s.celebrating);
  const concept = useLevelStore((s) => LEVELS[s.levelIndex].concept);
  const stars = useLevelStore((s) => starsFor(s.hintRung));
  if (!celebrating) return null;
  return (
    <div role="status" className="pointer-events-none absolute inset-x-0 top-[28%] flex justify-center">
      <div className="level-clear text-center">
        <Stars earned={stars} size={34} animate chime delay={150} />
        <div className="title-inscription text-6xl sm:text-7xl">Level clear!</div>
        <div className="mt-2 inline-block rounded-full bg-ink-950/70 px-3 py-1 font-mono text-[13px] font-bold text-teal-300">{concept}</div>
      </div>
    </div>
  );
}

/** Announces that an edit has made the goal reachable. */
function PathOpenToast() {
  const token = useLevelStore((s) => s.pathOpenToken);
  const celebrating = useLevelStore((s) => s.celebrating);
  const [hiddenToken, setHiddenToken] = useState(0);
  useEffect(() => {
    if (!token) return;
    const t = setTimeout(() => setHiddenToken(token), 3400);
    return () => clearTimeout(t);
  }, [token]);
  if (!token || token === hiddenToken || celebrating) return null;
  return (
    <div role="status" key={token} className="path-open pointer-events-none absolute left-1/2 top-[26%] -translate-x-1/2">
      <div className="panel flex items-center gap-3 px-4 py-2.5">
        <span className="path-open-gem" aria-hidden />
        <div>
          <div className="hud-label text-[11px] text-jade-400">Your code worked!</div>
          <div className="font-display text-[17px] font-bold text-white">The way is open — walk to the goal</div>
        </div>
      </div>
    </div>
  );
}

/** Standing on a ledge that was renamed into a goal: explain why it doesn't count. */
function FakeGoalToast() {
  const token = useLevelStore((s) => s.fakeGoalToken);
  const edit = useLevelStore((s) => FILE_LABEL[LEVELS[s.levelIndex].edit]);
  const [hiddenToken, setHiddenToken] = useState(0);
  useEffect(() => {
    if (!token) return;
    const t = setTimeout(() => setHiddenToken(token), 4200);
    return () => clearTimeout(t);
  }, [token]);
  if (!token || token === hiddenToken) return null;
  return (
    <div role="status" key={token} className="path-open pointer-events-none absolute left-1/2 top-[26%] w-[min(440px,92%)] -translate-x-1/2">
      <div className="panel flex items-center gap-3 border-ember-400/60! px-4 py-3">
        <span className="text-2xl" aria-hidden>
          🙃
        </span>
        <div>
          <div className="hud-label text-[11px] text-ember-300">Nice try!</div>
          <div className="font-display text-[15.5px] font-semibold leading-snug text-white">
            That isn&apos;t the real goal. Keep the level&apos;s own <code className="code-chip">start</code> and <code className="code-chip">goal</code> as they are — change the {edit} to build the way there.
          </div>
        </div>
      </div>
    </div>
  );
}

/** A brief flash when Dom falls off the world. */
function FallFlash() {
  const token = useLevelStore((s) => s.fallToken);
  if (!token) return null;
  return <div key={token} className="fall-flash pointer-events-none absolute inset-0" aria-hidden />;
}

function Step({ done, children }: { done: boolean; children: ReactNode }) {
  return (
    <span className={`flex items-center gap-1.5 ${done ? "text-jade-400" : "text-ink-200"}`}>
      <span className={`grid h-4 w-4 place-items-center rounded-full border-2 text-[9px] ${done ? "border-jade-400 bg-jade-400 text-ink-950" : "border-ink-400"}`} aria-hidden>{done ? "✓" : ""}</span>
      {children}
    </span>
  );
}

/** Teaches the controls on the first level, then gets out of the way. */
function ControlsCoach({ typing }: { typing: boolean }) {
  const moved = useLevelStore((s) => s.moved);
  const jumped = useLevelStore((s) => s.jumped);
  const seen = useProgressStore((s) => s.seenControls);
  const markSeen = useProgressStore((s) => s.markControlsSeen);
  const learned = seen || (moved && jumped);

  useEffect(() => {
    if (moved && jumped && !seen) markSeen();
  }, [moved, jumped, seen, markSeen]);

  if (typing) {
    return (
      <div className="panel-soft flex items-center gap-2 border-teal-400/50! px-3 py-1.5 text-[12.5px] text-teal-300">
        <span className="hud-label text-[11px] text-white">⏸ Time stopped</span>
        Dom waits while you code — even mid-jump. Press <span className="keycap">Esc</span> to let time run.
      </div>
    );
  }

  return (
    <div className="panel-soft flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 text-[12px] text-ink-300">
      {learned ? (
        <>
          <span className="flex items-center gap-1">
            <span className="keycap">A</span>
            <span className="keycap">D</span>
            <span className="hud-label ml-0.5 text-[11px]">Move</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="keycap">Space</span>
            <span className="hud-label ml-0.5 text-[11px]">Jump</span>
          </span>
          <span className="hidden text-[11px] text-ink-400 md:inline">Click into the code mid-jump to stop time · Right-drag look · Click a block to inspect</span>
        </>
      ) : (
        <>
          <span className="hud-label text-[11px] text-gold-400">Controls</span>
          <Step done={moved}>
            <span className="keycap">A</span>
            <span className="keycap">D</span> or arrows to walk
          </Step>
          <Step done={jumped}>
            <span className="keycap">Space</span> to jump
          </Step>
        </>
      )}
    </div>
  );
}

export function Hud({ typing }: { typing: boolean }) {
  const phase = useLevelStore((s) => s.phase);
  const flatten = useLevelStore((s) => s.flatten);
  const toggleFlatten = useLevelStore((s) => s.toggleFlatten);
  const resetLevel = useLevelStore((s) => s.resetLevel);
  const respawn = useLevelStore((s) => s.respawn);
  const view = useLevelStore((s) => s.view);
  const toggleView = useLevelStore((s) => s.toggleView);
  const levelIndex = useLevelStore((s) => s.levelIndex);
  const falls = useLevelStore((s) => s.falls);
  const gemTotal = useLevelStore((s) => s.gemTotal);
  const gemsGot = useLevelStore((s) => s.gemsCollected.length);
  const level = LEVELS[levelIndex];
  const chapter = chapterOf(level);
  const playing = phase === "playing";

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3">
      <div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="panel-soft pointer-events-auto min-w-0 sm:max-w-96 px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center gap-2 text-[12px] font-extrabold">
            <span className="rounded-full px-2 py-0.5 text-ink-950" style={{ background: SUBJECT_COLOR[chapter.subject] }}>
              {chapter.subject}
            </span>
            <span className="text-ink-300">
              Level {level.number}/{levelsIn(chapter.number).length}
            </span>
            {falls > 0 && <span className="rounded-full bg-blood-400/15 px-2 py-0.5 text-blood-400">Falls {falls}</span>}
            {gemTotal > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-teal-400/15 px-2 py-0.5 text-teal-300" title="Code gems: one on every block your edit made or moved. Walk into them!">
                <IconGem size={12} /> {Math.min(gemsGot, gemTotal)}/{gemTotal}
              </span>
            )}
          </div>
          <div className="mt-1 font-display text-[17px] font-bold leading-tight text-white sm:text-[19px]">{level.title}</div>
          <div className="mt-1 line-clamp-3 text-[12.5px] font-semibold leading-snug text-ink-200 sm:line-clamp-none sm:text-[13.5px]">
            <Code text={level.objective} />
          </div>
        </div>

        {playing && (
          <div className="pointer-events-auto flex shrink-0 flex-wrap justify-end gap-1.5 sm:gap-2">
            {!flatten && (
              <button onClick={clicked(toggleView)} className="btn btn-ghost btn-sm" title="Switch camera (V)" aria-label={view === "3d" ? "3D view" : "Side view"}>
                {view === "3d" ? <IconCube size={14} /> : <IconSide size={14} />}
                <span className="hidden sm:inline">{view === "3d" ? "3D view" : "Side view"}</span> <span className="hidden sm:contents"><span className="keycap">V</span></span>
              </button>
            )}
            <button onClick={clicked(toggleFlatten)} aria-pressed={flatten} className="btn btn-ghost btn-sm" title="See the ordinary web page this world is built from (F)" aria-label={flatten ? "Back to 3D" : "Web page"}>
              <IconLayers size={14} />
              <span className="hidden sm:inline">{flatten ? "Back to 3D" : "Web page"}</span> <span className="hidden sm:contents"><span className="keycap">F</span></span>
            </button>
            <button onClick={clicked(respawn)} className="btn btn-ghost btn-sm" title="Put Dom back at the start (R)" aria-label="Respawn">
              <IconRespawn size={14} /> <span className="hidden sm:contents"><span className="keycap">R</span></span>
            </button>
            <button onClick={clicked(resetLevel)} className="btn btn-ghost btn-sm" title={`Put the ${FILE_LABEL[level.edit]} back to how the level started`} aria-label="Reset code">
              <IconReset size={14} /> <span className="hidden sm:inline">Reset code</span>
            </button>
          </div>
        )}
      </div>

      {playing && !flatten && (
        <div className="flex items-end justify-between gap-3">
          <ControlsCoach typing={typing} />
        </div>
      )}

      {playing && flatten && (
        <div className="panel-soft self-start px-3 py-1.5 text-[13px] text-ink-100">
          This is the real web page your world is made of. Every block you stand on is one of these boxes.
        </div>
      )}

      {typing && playing && <div className="time-stop pointer-events-none absolute inset-0 rounded-[inherit]" aria-hidden />}
      <GuideBubble />
      <PathOpenToast />
      <FakeGoalToast />
      <LevelClear />
      <FallFlash />
    </div>
  );
}
