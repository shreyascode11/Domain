import { Fragment, type ReactNode } from "react";

/**
 * Renders lesson text: `code`, **bold** and *italic*. Code spans are parsed
 * first, so asterisks inside code are left alone. With `onCode`, each code
 * span becomes a button that hands its text back.
 */
export function Code({ text, onCode, codeTitle }: { text: string; onCode?: (code: string) => void; codeTitle?: (code: string) => string }) {
  const out: ReactNode[] = [];
  text.split(/(`[^`]+`)/g).forEach((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
      const code = part.slice(1, -1);
      out.push(
        onCode ? (
          <button key={i} type="button" onClick={() => onCode(code)} title={codeTitle?.(code)} className="code-chip code-chip-action">
            {code}
          </button>
        ) : (
          <code key={i} className="code-chip">
            {code}
          </code>
        )
      );
      return;
    }
    part.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).forEach((seg, j) => {
      if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
        out.push(
          <strong key={`${i}-${j}`} className="font-semibold text-ink-100">
            {seg.slice(2, -2)}
          </strong>
        );
      } else if (seg.startsWith("*") && seg.endsWith("*") && seg.length > 2) {
        out.push(<em key={`${i}-${j}`}>{seg.slice(1, -1)}</em>);
      } else if (seg) {
        out.push(<Fragment key={`${i}-${j}`}>{seg}</Fragment>);
      }
    });
  });
  return <>{out}</>;
}
