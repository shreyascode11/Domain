/**
 * A second line of defence for the HTML file, after validateHtml.
 *
 * The stage iframe shares the app's origin (layout is measured through it
 * synchronously), so markup that ran script there could reach the app. The
 * validator already rejects `on…=` attributes, but a hand-written parser can
 * always disagree with the browser's. This one asks the browser itself: the
 * markup is parsed by DOMParser (an inert document: no scripts run, no images
 * load, no handlers fire), and anything that could run code is removed.
 *
 * When nothing is found, the original string is returned untouched, so every
 * legitimate level renders exactly as before.
 */

/** Elements that can host a separate document or plugin. */
const EMBEDS = new Set(["IFRAME", "FRAME", "FRAMESET", "OBJECT", "EMBED", "PORTAL"]);
/** Attribute values that could become a javascript: URL. */
const URLISH = /^(href|src|action|formaction|xlink:href|data|poster|background|to|from|values|by)$/i;

const isScriptUrl = (value: string) =>
  // Browsers ignore whitespace and control characters inside the scheme.
  /^javascript:/i.test(value.replace(/[\u0000- \u007f-\u009f]/g, "")) || /^\s*(vbscript|data:text\/html)/i.test(value);

export function sanitizeLevelHtml(markup: string): { html: string; removed: number } {
  if (typeof DOMParser === "undefined") return { html: markup, removed: 0 };
  const parsed = new DOMParser().parseFromString(`<!doctype html><html><head></head><body>${markup}</body></html>`, "text/html");
  let removed = 0;
  for (const el of [...parsed.body.querySelectorAll("*")]) {
    if (EMBEDS.has(el.tagName.toUpperCase())) {
      el.remove();
      removed++;
      continue;
    }
    for (const attr of [...el.attributes]) {
      if (/^on/i.test(attr.name) || (URLISH.test(attr.name) && isScriptUrl(attr.value)) || attr.name.toLowerCase() === "srcdoc") {
        el.removeAttribute(attr.name);
        removed++;
      }
    }
  }
  return removed ? { html: parsed.body.innerHTML, removed } : { html: markup, removed: 0 };
}
