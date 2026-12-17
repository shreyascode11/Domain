"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { HiddenStage } from "./HiddenStage";
import { Scene3D } from "./Scene3D";
import { Hud } from "./Hud";
import { CodePanel } from "./CodePanel";
import { Inspector } from "./Inspector";
import { IntroOverlay, DebriefOverlay, ChapterCompleteOverlay, LevelMap } from "./Overlays";
import { SiteOverlay } from "./SiteBuild";
import { IconBolt, IconFlame, IconMap, IconMute, IconSite, IconSound } from "./Icons";
import { DomFace } from "./Emblems";
import { SUBJECT_COLOR, SUBJECT_SHORT } from "@/lib/theme";
import { rankFor, dayKey, isYesterday } from "@/lib/ranks";
import { useLevelStore, useProgressStore, useAdminStore, checkAdmin, firstIncompleteIndex, isUnlocked } from "@/lib/store";
import { CHAPTERS, LEVELS, chapterOf, levelsIn } from "@/lib/levels";
import { STAGE_WIDTH, STAGE_HEIGHT } from "@/lib/constants";
import { cameraInput, touchInput, LOOK_LIMIT, ZOOM_LIMIT } from "@/lib/input";
import { isTypingTarget } from "@/hooks/useKeyboardControls";
import { sound } from "@/lib/audio";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The whole course along the header's bottom edge: one segment per world,
 * sized by its lesson count and filled in its colour as you clear lessons.
 */
function CourseStrip() {
  const progress = useProgressStore((s) => s.levels);
  const current = useLevelStore((s) => LEVELS[s.levelIndex].chapter);
  return (
    <div className="absolute inset-x-0 bottom-0 flex h-[3px] gap-[3px] bg-ink-950" aria-hidden>
      {CHAPTERS.map((c) => {
        const lessons = levelsIn(c.number);
        const done = lessons.filter((l) => progress[l.id]?.completed).length;
        const color = SUBJECT_COLOR[c.subject];
        return (
          <div key={c.number} className="relative h-full overflow-hidden" style={{ flex: lessons.length, background: c.number === current ? `${color}40` : "#211f4e" }}>
            <div className="h-full transition-[width] duration-700" style={{ width: `${(done / lessons.length) * 100}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
          </div>
        );
      })}
    </div>
  );
}

/** Your builder rank, XP toward the next one, and the daily streak. */
function RankChip() {
  const xp = useProgressStore((s) => s.xp);
  const streak = useProgressStore((s) => s.streak);
  const rank = rankFor(xp);
  // A streak only counts if you played today or yesterday.
  const alive = streak.last !== null && (streak.last === dayKey() || isYesterday(streak.last));
  const days = alive ? streak.count : 0;
  return (
    <div className="flex items-center gap-2">
      <div
        className="hidden h-10 items-center gap-2.5 rounded-xl border-2 border-ink-700 bg-ink-850 pl-1.5 pr-3 lg:flex"
        title={rank.next ? `${xp} / ${rank.next.xp} XP to ${rank.next.name}` : `${xp} XP`}
      >
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gold-400 text-[#5a3600] shadow-[0_2px_0_#c98a00]">
          <IconBolt size={15} />
        </span>
        <div className="flex w-28 flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 leading-none">
            <span className="truncate font-display text-[12.5px] font-semibold text-gold-200">{rank.name}</span>
            <span className="text-[10.5px] font-extrabold text-ink-400">{xp}</span>
          </div>
          <div className="meter h-2!">
            <span className="bg-gold-400" style={{ width: `${Math.max(4, Math.round(rank.progress * 100))}%` }} />
          </div>
        </div>
      </div>
      <span
        className={`flex h-10 items-center gap-1 rounded-xl border-2 px-2.5 ${days > 0 ? "border-ember-400/50 bg-ember-400/15 text-ember-300" : "border-ink-700 bg-ink-850 text-ink-500"}`}
        aria-label={`${days}-day streak`}
        title={days > 0 ? `${days}-day streak — finish a lesson tomorrow to keep it` : "Finish a lesson to start a streak"}
      >
        <IconFlame size={17} />
        <span className="font-display text-[16px] font-bold">{days}</span>
      </span>
    </div>
  );
}

function TouchButton({ label, input, children }: { label: string; input: keyof typeof touchInput; children: React.ReactNode }) {
  const set = (on: boolean) => (e: ReactPointerEvent) => {
    e.preventDefault();
    touchInput[input] = on;
  };
  return (
    <button
      aria-label={label}
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerCancel={set(false)}
      onPointerLeave={set(false)}
      onContextMenu={(e) => e.preventDefault()}
      className="btn btn-ghost pointer-events-auto h-14 w-14 select-none p-0! text-xl"
    >
      {children}
    </button>
  );
}

/**
 * The level view: 3D world + side panel. The page the world is built from
 * is always laid out at a fixed STAGE_WIDTH × STAGE_HEIGHT (lib/constants.ts)
 * so the px → world-unit mapping stays exact.
 */
export function PlayClient() {
  const flatten = useLevelStore((s) => s.flatten);
  const phase = useLevelStore((s) => s.phase);
  const levelIndex = useLevelStore((s) => s.levelIndex);
  const loadLevel = useLevelStore((s) => s.loadLevel);
  const progress = useProgressStore((s) => s.levels);
  const worldReady = useLevelStore((s) => s.measuredLoadToken === s.levelLoadToken);
  const [hydrated, setHydrated] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [siteOpen, setSiteOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [coarse, setCoarse] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [pageScale, setPageScale] = useState(1);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const chapter = chapterOf(LEVELS[levelIndex]);

  // Browser-only state, read after mount so server and client HTML agree.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMuted(sound.isMuted());
    setCoarse(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  // Is the keyboard typing into an editor right now?
  useEffect(() => {
    const update = () => setTyping(isTypingTarget(document.activeElement));
    const later = () => setTimeout(update, 0);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", later);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", later);
    };
  }, []);

  // Shortcuts work whenever you aren't typing — no need to click the world first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (isTypingTarget(e.target)) return;
      if (e.target instanceof HTMLElement && e.target.closest("[role='dialog']") && e.code !== "Escape") return;
      if (e.code === "KeyM") {
        setSiteOpen(false);
        setMapOpen((open) => !open);
        return;
      }
      if (e.code === "KeyB") {
        setMapOpen(false);
        setSiteOpen((open) => !open);
        return;
      }
      const s = useLevelStore.getState();
      if (s.phase !== "playing" || mapOpen || siteOpen) return;
      if (e.code === "KeyF") s.toggleFlatten();
      else if (e.code === "KeyR") s.respawn();
      else if (e.code === "KeyV") s.toggleView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mapOpen, siteOpen]);

  // The flattened page is scaled to fit inside the viewport.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setPageScale(Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT) * 0.96);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load saved progress, then open the first unfinished level (or ?level=N if unlocked).
  useEffect(() => {
    Promise.all([useProgressStore.persist.rehydrate(), checkAdmin()]).then(() => {
      const saved = useProgressStore.getState().levels;
      const requested = Number(new URLSearchParams(window.location.search).get("level"));
      const index =
        Number.isInteger(requested) && requested >= 1 && requested <= LEVELS.length && isUnlocked(requested - 1, saved)
          ? requested - 1
          : firstIncompleteIndex(saved);
      loadLevel(index);
      setHydrated(true);
    });
  }, [loadLevel]);

  // Wheel zoom without scrolling the page (needs a non-passive listener).
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const s = useLevelStore.getState();
      if (s.phase !== "playing" || s.flatten) return;
      // A dialog over the world (the map, a hint) scrolls itself instead.
      if (e.target instanceof Element && e.target.closest('[role="dialog"]')) return;
      e.preventDefault();
      cameraInput.zoom = clamp(cameraInput.zoom * Math.exp(e.deltaY * 0.0012), ZOOM_LIMIT.min, ZOOM_LIMIT.max);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Right- or middle-drag looks around; the view springs back when released.
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (document.activeElement instanceof HTMLElement && isTypingTarget(document.activeElement)) document.activeElement.blur();
    if (e.button !== 2 && e.button !== 1) return;
    e.preventDefault();
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    cameraInput.dragging = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    cameraInput.lookYaw = clamp(cameraInput.lookYaw - (e.clientX - d.x) * 0.004, -LOOK_LIMIT.yaw, LOOK_LIMIT.yaw);
    cameraInput.lookPitch = clamp(cameraInput.lookPitch + (e.clientY - d.y) * 0.003, -LOOK_LIMIT.pitch, LOOK_LIMIT.pitch);
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    cameraInput.dragging = false;
  };

  const completed = LEVELS.filter((l) => progress[l.id]?.completed).length;
  const admin = useAdminStore((s) => s.admin);

  return (
    <div className="bg-night-map flex h-screen w-full flex-col text-ink-100">
      <header className="relative flex h-16 shrink-0 items-center justify-between gap-2 bg-ink-900/90 px-3 sm:gap-4 sm:px-4">
        <CourseStrip />
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="wiggle-hover flex shrink-0 items-center gap-2" title="Title screen">
            <DomFace size={32} />
            <span className="title-inscription hidden text-[22px] leading-none sm:inline">DOMAIN</span>
          </Link>
          {admin && (
            <Link href="/admin" className="pill shrink-0 border-2 border-grape-400/50 bg-grape-500/20 text-grape-300" title="Admin mode: every level is unlocked">
              Admin
            </Link>
          )}
          {/* The wrapper hides it: .pill sets its own display, which a utility on it can't override. */}
          <span className="hidden min-w-0 md:flex">
            <span
              className="pill min-w-0 border-2"
              style={{ color: SUBJECT_COLOR[chapter.subject], borderColor: `${SUBJECT_COLOR[chapter.subject]}55`, background: `${SUBJECT_COLOR[chapter.subject]}1a` }}
            >
              <span className="shrink-0">World {chapter.number}</span>
              <span className="truncate font-semibold text-ink-200">{chapter.title}</span>
            </span>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden items-center gap-1 rounded-xl border-2 border-ink-700 bg-ink-850 px-2 py-1 2xl:flex" aria-label={`${completed} of ${LEVELS.length} lessons complete`}>
            {CHAPTERS.map((c) => {
              const inChapter = levelsIn(c.number);
              const done = inChapter.filter((l) => progress[l.id]?.completed).length;
              const gold = inChapter.filter((l) => progress[l.id]?.gold).length;
              const active = c.number === chapter.number;
              const color = SUBJECT_COLOR[c.subject];
              return (
                <div
                  key={c.number}
                  className={`flex w-20 flex-col gap-1 rounded-lg px-1.5 py-1 ${active ? "bg-ink-700/70" : ""}`}
                  title={`${c.subject}: ${done}/${inChapter.length} complete · ${gold} gold`}
                >
                  <div className="flex items-baseline justify-between gap-1 text-[11px] font-extrabold leading-none">
                    <span style={{ color: active ? color : undefined }} className={active ? "" : "text-ink-500"}>
                      {SUBJECT_SHORT[c.subject]}
                    </span>
                    <span className={active ? "text-ink-200" : "text-ink-500"}>
                      {done}/{inChapter.length}
                    </span>
                  </div>
                  <div className="meter h-1.5!">
                    <span style={{ width: `${(done / inChapter.length) * 100}%`, background: active ? color : "#5a57a0" }} />
                  </div>
                </div>
              );
            })}
          </div>
          {hydrated && <RankChip />}
          <button
            onClick={(e) => {
              const next = sound.toggleMute();
              setMuted(next);
              if (!next) sound.click();
              if (e.detail > 0) e.currentTarget.blur();
            }}
            className="btn btn-ghost btn-sm"
            title={muted ? "Unmute sound" : "Mute sound"}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
          >
            {muted ? <IconMute size={15} /> : <IconSound size={15} />}
          </button>
          <button
            onClick={(e) => {
              setMapOpen(false);
              setSiteOpen(true);
              if (e.detail > 0) e.currentTarget.blur();
            }}
            className="btn btn-ghost btn-sm"
            title="See the website you're building (B)"
            aria-label="My site"
          >
            <IconSite size={15} /> <span className="hidden md:inline">My site</span> <span className="hidden xl:contents"><span className="keycap">B</span></span>
          </button>
          <button
            onClick={(e) => {
              setSiteOpen(false);
              setMapOpen(true);
              if (e.detail > 0) e.currentTarget.blur();
            }}
            className="btn btn-ghost btn-sm"
            title="World map (M)"
            aria-label="Map"
          >
            <IconMap size={15} /> <span className="hidden md:inline">Map</span> <span className="hidden xl:contents"><span className="keycap">M</span></span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <div className="flex h-[62vh] min-h-105 min-w-0 p-3 pb-4 lg:h-auto lg:flex-[1.65]">
          <div
            ref={viewportRef}
            data-world
            tabIndex={-1}
            aria-label="Game world. A and D or the arrow keys move, Space jumps. Right-drag to look around, scroll to zoom."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative h-full w-full overflow-hidden rounded-[20px] bg-ink-950 outline-none transition-shadow ${
              !typing && phase === "playing"
                ? "shadow-[0_0_0_3px_rgba(63,210,250,0.7),0_6px_0_3px_#0b0a1f,0_0_40px_-6px_rgba(63,210,250,0.35)]"
                : "shadow-[0_0_0_3px_#2d2b63,0_6px_0_3px_#0b0a1f]"
            }`}
          >
            <HiddenStage visible={flatten} scale={pageScale} />
            <div
              style={{
                position: "absolute",
                inset: 0,
                opacity: flatten ? 0 : 1,
                pointerEvents: flatten ? "none" : "auto",
                transition: "opacity 180ms ease",
              }}
            >
              <Scene3D />
            </div>
            {!worldReady && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-ink-950">
                <span className="float-y">
                  <DomFace size={56} />
                </span>
                <span className="font-display text-[17px] font-semibold text-gold-300">Raising the world from the page…</span>
              </div>
            )}
            <Hud typing={typing} />
            {!flatten && phase === "playing" && <Inspector />}

            {coarse && phase === "playing" && !flatten && (
              <div className="pointer-events-none absolute inset-x-3 bottom-14 z-10 flex justify-between">
                <div className="flex gap-2">
                  <TouchButton label="Move left" input="left">
                    ◀
                  </TouchButton>
                  <TouchButton label="Move right" input="right">
                    ▶
                  </TouchButton>
                </div>
                <TouchButton label="Jump" input="jump">
                  ▲
                </TouchButton>
              </div>
            )}

            {hydrated && phase === "intro" && <IntroOverlay />}
            {phase === "debrief" && <DebriefOverlay />}
            {phase === "chapter-complete" && <ChapterCompleteOverlay onOpenMap={() => setMapOpen(true)} />}
            {mapOpen && <LevelMap onClose={() => setMapOpen(false)} />}
            {siteOpen && <SiteOverlay currentId={LEVELS[levelIndex].id} onClose={() => setSiteOpen(false)} />}
          </div>
        </div>

        <div className="min-h-80 flex-1 p-3 pt-0 lg:min-h-0 lg:min-w-100 lg:max-w-150 lg:pl-0 lg:pt-3">
          <CodePanel />
        </div>
      </div>
    </div>
  );
}
