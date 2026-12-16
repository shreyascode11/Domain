"use client";

import { useState } from "react";
import type { EditorView } from "@codemirror/view";
import { useLevelStore } from "@/lib/store";
import { HINT_RUNGS, LEVELS } from "@/lib/levels";
import { Code } from "./Code";
import { GuidePortrait } from "./Emblems";
import { IconBulb, IconCheck } from "./Icons";

/** "Open the **CSS** tab." is already done once you're looking at the editor. */
const OPENS_TAB = /^open the \*\*\w+\*\* tab\.?$/i;
/** Steps that ask you to write something new, so their code is inserted rather than searched for. */
const WRITES = /\b(type|add|write|insert)\b/i;

/** Leading whitespace of the nearest non-blank line at or above `lineNo`. */
function indentNear(view: EditorView, lineNo: number) {
  for (let n = lineNo; n >= 1; n--) {
    const text = view.state.doc.line(n).text;
    if (text.trim()) return text.match(/^\s*/)?.[0] ?? "";
  }
  return "";
}

/** Select `code` in the editor if it's there. Returns false when it isn't. */
function find(view: EditorView, code: string) {
  const doc = view.state.doc.toString();
  const head = view.state.selection.main.to;
  const at = doc.indexOf(code, head) >= 0 ? doc.indexOf(code, head) : doc.indexOf(code);
  if (at < 0) return false;
  view.dispatch({ selection: { anchor: at, head: at + code.length }, scrollIntoView: true });
  view.focus();
  return true;
}

const SLOT_COMMENT = /^\s*(<!--|\/\*|\/\/).*\b(below|here|write|add)\b/i;

/**
 * The level's own "write new things below" slot: the lines after such a
 * comment, up to the first line indented less than it (the closing tag).
 * Returns the first blank line there, or the last line to add after.
 */
function slotLine(view: EditorView) {
  const doc = view.state.doc;
  for (let n = 1; n <= doc.lines; n++) {
    const text = doc.line(n).text;
    if (!SLOT_COMMENT.test(text)) continue;
    const indent = text.match(/^\s*/)?.[0].length ?? 0;
    let last = doc.line(n);
    for (let k = n + 1; k <= doc.lines; k++) {
      const l = doc.line(k);
      if (!l.text.trim()) return l;
      if ((l.text.match(/^\s*/)?.[0].length ?? 0) < indent) break;
      last = l;
    }
    return last;
  }
  return null;
}

/** Put `code` on its own line: in the level's slot if it has one, else at the cursor. */
function insert(view: EditorView, code: string) {
  const { state } = view;
  let line = slotLine(view) ?? state.doc.lineAt(state.selection.main.head);
  // Never touched the editor yet: aim for the blank line the level left under a
  // comment ("Write new stones below"), else the first blank line inside a block.
  if (!slotLine(view) && !view.hasFocus && state.selection.main.head === 0) {
    const blankAfter = (test: (prev: string) => boolean) => {
      for (let n = 2; n <= state.doc.lines; n++) {
        if (!state.doc.line(n).text.trim() && test(state.doc.line(n - 1).text)) return state.doc.line(n);
      }
      return null;
    };
    line = blankAfter((prev) => /^\s*(<!--|\/\*|\/\/)/.test(prev)) ?? blankAfter((prev) => /^\s+\S/.test(prev)) ?? state.doc.line(state.doc.lines);
  }
  const indent = indentNear(view, line.number);
  const text = line.text.trim() ? `\n${indent}${code}` : `${indent}${code}`;
  const from = line.text.trim() ? line.to : line.from;
  view.dispatch({ changes: { from, to: line.to, insert: text }, selection: { anchor: from + text.length }, scrollIntoView: true });
  view.focus();
}

function HintRow({ editName }: { editName: string }) {
  const hintRung = useLevelStore((s) => s.hintRung);
  const revealHint = useLevelStore((s) => s.revealHint);
  const hints = useLevelStore((s) => LEVELS[s.levelIndex].hints);
  const [confirm, setConfirm] = useState(false);
  const latest = hintRung > 0 ? hintRung - 1 : null;
  const nextIsReveal = hintRung === 4;

  return (
    <div className="border-t-2 border-ink-800 pt-2.5">
      {latest !== null && (
        <div className="rise-in mb-2 flex gap-2.5" key={latest}>
          <GuidePortrait size={32} />
          <div className="min-w-0 text-[13.5px] leading-snug text-ink-100">
            <div className="hud-label text-[10.5px] text-gold-400">
              Hint {latest + 1} of 5 · {HINT_RUNGS[latest]}
            </div>
            <Code text={hints[latest]} />
          </div>
        </div>
      )}
      {confirm ? (
        <div className="rounded-xl border-2 border-ember-500/50 bg-ember-500/10 p-2.5 text-[13px] text-ember-300">
          The last hint shows the exact {editName}. You still clear the level, just without the gold seal.
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => {
                revealHint();
                setConfirm(false);
              }}
              className="btn btn-primary btn-sm"
            >
              Show it
            </button>
            <button onClick={() => setConfirm(false)} className="btn btn-ghost btn-sm">
              I&apos;ll try more
            </button>
          </div>
        </div>
      ) : (
        hintRung < 5 && (
          <button onClick={() => (nextIsReveal ? setConfirm(true) : revealHint())} className="btn btn-yellow btn-sm">
            <IconBulb size={13} />
            {hintRung === 0 ? "Stuck? Get a hint" : nextIsReveal ? "Show me the answer" : "Another hint"}
            <span className="ml-1 rounded-full bg-black/15 px-1.5 text-[11px]">{hintRung}/5</span>
          </button>
        )
      )}
    </div>
  );
}

/**
 * The level's task, steps and hints, pinned above the editor — so you never
 * have to leave your code to remember what you were doing.
 */
export function MissionCard({ getView }: { getView: () => EditorView | null | undefined }) {
  const level = useLevelStore((s) => LEVELS[s.levelIndex]);
  const pathOpen = useLevelStore((s) => s.pathOpen);
  const ledgesIntact = useLevelStore((s) => s.ledgesIntact);
  const [open, setOpen] = useState(true);
  const [ticked, setTicked] = useState<Record<number, boolean>>({});
  const editName = level.edit === "js" ? "JavaScript" : level.edit.toUpperCase();
  const steps = level.steps.map((text, i) => ({ text, i })).filter((s) => !OPENS_TAB.test(s.text));
  const status = !ledgesIntact ? "fake" : pathOpen ? "open" : "blocked";

  const onCode = (step: string) => (code: string) => {
    const view = getView();
    if (!view) return;
    if (WRITES.test(step) || !find(view, code)) insert(view, code);
  };

  return (
    <section aria-label="Mission" className="shrink-0 border-b-2 border-ink-800 bg-ink-900/80">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-2.5 px-4 py-2 text-left hover:bg-ink-850">
        <span className="hud-label text-[11px] text-gold-400">Mission</span>
        <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-ink-100">
          <Code text={level.objective} />
        </span>
        <span
          className={`pill shrink-0 px-2! py-0.5! text-[11px] ${
            status === "open" ? "bg-jade-500/20 text-jade-400" : status === "fake" ? "bg-ember-500/20 text-ember-300" : "bg-ink-700/70 text-ink-300"
          }`}
          title="Can Dom reach the goal with the code as it is now?"
        >
          <span aria-hidden className={`h-2 w-2 rounded-full ${status === "open" ? "bg-jade-400 shadow-[0_0_6px_rgba(126,224,74,0.9)]" : status === "fake" ? "bg-ember-400" : "bg-ink-400"}`} />
          {status === "open" ? "Path open — go!" : status === "fake" ? "Keep start & goal" : "Path blocked"}
        </span>
        <span aria-hidden className={`text-ink-400 transition-transform ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      {open && (
        <div className="max-h-[38vh] space-y-2 overflow-y-auto px-4 pb-3">
          <ol className="space-y-1">
            {steps.map(({ text, i }, n) => {
              const on = !!ticked[i];
              return (
                <li key={i} className={`flex items-start gap-2.5 rounded-lg px-1.5 py-1 text-[13.5px] leading-snug ${on ? "text-ink-500" : "text-ink-200"}`}>
                  <button
                    onClick={() => setTicked((t) => ({ ...t, [i]: !on }))}
                    aria-pressed={on}
                    aria-label={`Step ${n + 1} done`}
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 text-[11px] font-black transition-colors ${
                      on ? "border-jade-400 bg-jade-400 text-ink-950" : "border-ink-500 text-ink-400 hover:border-gold-400"
                    }`}
                  >
                    {on ? <IconCheck size={12} /> : n + 1}
                  </button>
                  <span className={on ? "line-through decoration-ink-600" : ""}>
                    <Code text={text} onCode={onCode(text)} codeTitle={() => (WRITES.test(text) ? "Click to put this in your code" : "Click to find this in your code")} />
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="text-[11.5px] text-ink-500">Tip: click any blue code above to find it in your file — or drop it in, when a step says to type it.</p>
          <HintRow editName={editName} />
        </div>
      )}
    </section>
  );
}
