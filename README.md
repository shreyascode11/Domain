<div align="center">

# DOMAIN

### Learn to build the web by playing inside it.

A 3D platformer where every level is a real web page. Fix the HTML, CSS or JavaScript, and walk across what you built.

### [▶ Play it now](https://domain-indol-nine.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r186-000000?logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Lessons](https://img.shields.io/badge/lessons-120-e9a23b)
![License](https://img.shields.io/badge/license-All_rights_reserved-lightgrey)

<br>

<img src="docs/screenshots/play.jpg" alt="A lesson in DOMAIN: Dom collects a code gem on a stone the learner just wrote; the mission card and HTML editor are on the right" width="900">

</div>

---

## Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [The course](#the-course)
- [How it plays](#how-it-plays)
- [How it works](#how-it-works)
- [Design](#design)
- [Security](#security)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Admin mode](#admin-mode)
- [Controls](#controls)
- [Project structure](#project-structure)
- [Adding a lesson](#adding-a-lesson)
- [License](#license)

## Overview

DOMAIN teaches web development from zero by turning code into terrain.

Each level is a genuine HTML document. The browser lays it out, the game measures every element, and each one becomes a block in a floating 3D world. Every level starts **broken**: a bridge too short, a gate that won't open, stairs built in the wrong order. You learn one idea, change the code, and the world rebuilds so you can cross it.

As you finish lessons you also build a real website, the **Anthill Bakery**. It starts as a blank page. HTML gives it content, CSS gives it style, Flexbox arranges it, and JavaScript makes it interactive, one piece per lesson.

**Highlights**

- **120 lessons** across HTML, CSS, Flexbox and JavaScript, each with an explanation, annotated example, steps, a reference card, five progressive hints, a debrief and a quiz.
- **Time stops while you code.** Click into the editor mid-jump and Dom freezes in the air: write the floor beneath him, press <kbd>Esc</kbd>, and land on it.
- **Code gems.** Every block your edit creates or moves carries a gem; picking it up names the element you wrote (`+ <div.stone>`).
- **Gentle on beginners:** the mission, steps and hints sit right above the editor, step code is clickable, and the Old Ant offers help after two falls.
- **The real browser is the rules engine.** CSS is never simulated: if the browser renders it, the world matches it.
- **JavaScript runs for real**, with loop guards, beginner-friendly errors, a console, modules, a pretend server for `fetch`, and sandboxed storage.
- **A website that grows with you**, shown after every lesson as a before-and-after reveal.
- **It feels like a game:** four themed worlds, chunky pressable buttons, dust and confetti, a "Level clear!" celebration, 1–3 stars per level, XP, eight builder ranks and a daily streak — and the world tells you the moment your code makes the goal reachable.
- **In-world DevTools:** click any block to inspect its element, box, CSS rules and event listeners, or press **F** to see the flat page.
- **Plays on any screen:** the header and in-game controls reshape themselves from a wide desktop down to a phone, with touch buttons on touch screens.

## Screenshots

<table>
<tr>
<td width="50%"><img src="docs/screenshots/timestop.jpg" alt="Dom frozen in mid-air over a gap while the learner types in the editor, with a frosty rim around the world" width="100%"><br><em>Time stops while you code: Dom hangs over the gap until you've written the floor.</em></td>
<td width="50%"><img src="docs/screenshots/worlds.jpg" alt="The four worlds side by side: a turquoise HTML morning, a pink CSS sunset, an amber Flexbox twilight and a violet JavaScript night" width="100%"><br><em>Four worlds, one per subject, each with its own sky and drifting code.</em></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/hero.jpg" alt="The DOMAIN landing page: the headline, a Play button, and a live CSS demo" width="100%"><br><em>The landing page proves the mechanic: change a property, watch the ground move.</em></td>
<td width="50%"><img src="docs/screenshots/site.jpg" alt="The website you build, with a checklist of pieces earned" width="100%"><br><em>The website you build, one piece per lesson.</em></td>
</tr>
</table>

## The course

```mermaid
flowchart LR
    A["<b>1 · HTML</b><br/>20 lessons<br/><i>what things are</i>"] --> B["<b>2 · CSS</b><br/>38 lessons<br/><i>how they look</i>"]
    B --> C["<b>3 · Flexbox</b><br/>12 lessons<br/><i>how they're arranged</i>"]
    C --> D["<b>4 · JavaScript</b><br/>50 lessons<br/><i>how they change</i>"]
    D --> E(["A finished, interactive website"])
```

| Chapter | Lessons | Topics |
| --- | :---: | --- |
| **HTML** | 20 | Elements, attributes, nesting, `div`/`span`, semantic sections, `id`/`class`, `data-*`, headings, paragraphs, emphasis, lists, links, `target`/`rel`, images, forms, validation, tables, the `<head>`, alt text |
| **CSS** | 38 | Selectors and combinators, pseudo-classes and pseudo-elements, specificity, inheritance, `!important`, the box model, units, `calc`/`clamp`, colour, positioning, `z-index`, overflow, Grid, backgrounds, shadows, gradients, typography, custom properties, transitions |
| **Flexbox** | 12 | Container vs item, `display: flex`, direction, wrap, `justify-content`, `align-items`, `align-content`, `gap`, grow/shrink/basis, `align-self`/`order`, the `min-width: auto` gotcha, patterns and when to use Grid |
| **JavaScript** | 50 | `let`/`const`, types, references, equality and truthiness, template literals, operators, control flow, loops, functions, hoisting, scope, closures, `this`, callbacks, arrays, objects, JSON, the DOM, events, delegation, timers, promises, `async`/`await`, `Promise.all`, `fetch`, loading and error states, modules, storage, debugging, classes, `Map`/`Set`, regex, dates, strict mode |

## How it plays

Each level is short: one idea, one broken page, one way across.

1. **The briefing.** The Old Ant explains the idea in a sentence and gives you the mission. *Let's go!* opens the file you'll edit.
2. **The mission card.** Pinned above the editor: the task, tickable steps, a live **Path blocked / Path open — go!** status and the hint ladder. Code in a step is clickable — it finds that code in your file, or drops it into the level's "write here" slot when the step says to type it.
3. **Code while time stands still.** As long as the editor has focus, Dom's physics pause, even mid-jump. Your edits still rebuild the world, and a block that appears under Dom lifts him onto it. Press <kbd>Esc</kbd> and time runs again.
4. **Walk it.** Gems spin above every block your code made or moved, compared with the page as the level opened. Collect them on the way to the gold ledge.
5. **The debrief.** Stars, XP, your streak, the code gems you collected, exactly what you changed, the rule to remember, a quiz, and the new piece of your website.

| Reward | How you earn it |
| --- | --- |
| ⭐⭐⭐ Stars | 3 for solving without hints, 2 after one or two hints, 1 after more. Your best is kept and shown on the map. |
| 🏅 Gold seal | Solving it the way the lesson teaches (each lesson's rubric), without the final "show me the answer" hint. |
| 💎 Code gems | One on each block your edit built or moved. They're a tally, not XP, so padding the page earns nothing. |
| ⚡ XP · 🔥 Streak | XP for a first clear, a first gold seal and each new day of your streak; eight builder ranks to climb. |

**Fair play.** Only the level's own start and goal count: renaming another block to `goal` (in HTML, or with `classList` in JavaScript) gets a "Nice try!" instead of a win.

## How it works

### Architecture

```mermaid
flowchart TB
    subgraph Editor["Code panel · CodeMirror 6"]
        HTML[HTML] ~~~ CSS[CSS] ~~~ JS[JavaScript]
    end

    Editor -->|"validated edits"| Store[("Game state<br/>Zustand")]
    Store --> Stage

    subgraph Stage["Hidden stage · same-origin iframe"]
        Layout["Browser layout engine"] --> Measure["getBoundingClientRect()<br/>getComputedStyle()"]
    end

    JS -->|"Run"| Runner["JavaScript runner"]
    Runner -->|"changes the DOM"| Stage
    Measure -->|"world objects"| World

    subgraph World["3D world · React Three Fiber"]
        Blocks["Blocks & containers"] --- Physics["Box-based platformer physics"]
        Physics --- Camera["Player & camera"]
    end

    World -->|"reaches the goal"| Debrief["Debrief · rubric · quiz"]
    Debrief --> Progress[("Saved progress<br/>localStorage")]
    Progress --> Site["Anthill Bakery site<br/>one piece per lesson"]
```

1. **You edit code.** HTML and CSS are checked as you type, and invalid code never reaches the world, so a half-typed line can't break it.
2. **The browser lays out the page** inside a hidden iframe fixed at 900 × 520 px.
3. **Every element is measured** and becomes a world object. Elements with no child elements are solid, walkable blocks; elements with children are drawn as translucent frames.
4. **The 3D scene and physics** read those same objects, so what you see, what you stand on and what the code says always agree.
5. **Reaching the goal** runs the lesson's rubric for a gold seal, saves your progress, and adds that lesson's piece to your website.

### The lesson loop

```mermaid
sequenceDiagram
    actor Learner
    participant Game
    participant Stage as Hidden page
    participant World as 3D world

    Game->>Learner: Lesson intro and what it adds to your site
    Game->>Stage: Load the broken HTML, CSS and JS
    Stage->>World: Measured layout: the gap is too wide
    Learner->>World: Tries to cross and falls
    Learner->>Game: Reads the lesson, asks for hints, edits the code
    Game->>Stage: Apply the fix
    Stage->>World: New layout: the bridge reaches
    Learner->>World: Walks to the goal
    Game->>Learner: Debrief, gold seal, quiz and "your website grew"
```

Every level is designed around the character's measured reach, **about 200 px across and 100 px up**. A broken layout is always clearly out of reach and a fixed one clearly within it, so your code decides the outcome, not your timing.

### The JavaScript runner

```mermaid
flowchart LR
    Code["Your code"] --> Parse["Parse and syntax check<br/>(acorn)"]
    Parse --> Modules["import / export<br/>rewritten to module lookups"]
    Modules --> Guards["Loop guards inserted"]
    Guards --> Run["Runs in the level's page<br/>(strict mode)"]

    Run -.-> Console["Console<br/>log · table · count · group · time"]
    Run -.-> Fetch["fetch<br/>pretend server with status codes and delays"]
    Run -.-> Storage["localStorage / sessionStorage<br/>sandboxed per level"]
    Run -.-> Errors["Friendly error messages"]
```

- **Loop guards** stop runaway loops after 10,000 turns and explain why, instead of freezing the tab.
- **Modules:** lessons can ship their own module files, and `import`/`export` work between them.
- **`fetch`** talks to a small pretend server defined by the level. Requests really wait, return real `Response` objects, and can fail with `400`, `404` or `503`, which is enough to teach loading and error states properly.
- **Storage** is isolated per level and never touches the game's own saved progress.
- **Errors** are translated into plain language, like “Tried to use `.forEach` on nothing (`null`)”, with a hint about the likely cause.

## Design

The interface is a **cozy arcade at night**: a deep violet-navy frame around a vivid 3D world, with rounded, chunky pieces that feel like they can be pressed. It borrows what the most-loved learning games do well:

| Colour | Means | Where you see it |
| --- | --- | --- |
| 🟢 Green | Go, correct, done | The main action button, passing checks, cleared levels |
| 🟡 Yellow | XP and rewards | Titles, the XP meter, numbered steps |
| 🟠 Orange | Heat | The daily streak flame |
| 🔵 Sky blue | Things you can use or edit | The editable file, info, the Run button |
| 🟣 Purple | The map and rare things | The world map, admin mode |
| 🔴 Red | Errors | Code errors, falls |

- **Buttons press down.** Every button sits on a darker lip and sinks into it when clicked, with springy easing. Disabled buttons switch to the neutral panel colours, so they read as "not yet".
- **Each subject is a world with its own colour:** HTML green, CSS sky, Flexbox orange, JavaScript purple, used on the landing page, in the header and on the lesson card.
- **Each world has its own magic hour** (`lib/biomes.ts`): a turquoise morning for HTML, a candy sunset for CSS, amber twilight for Flexbox and a crystal night for JavaScript, each with a coloured sea of cloud and bits of its language (`</>`, `{ }`, `flex`, `=>`) drifting through the sky.
- **The world map is a night-sky star chart:** each chapter a region edged in its colour, gold routes for cleared paths, stars over finished levels.
- **Headers that know where you are.** In the game, a thin strip along the header's bottom edge shows the whole course, one segment per world, filling in its colour as you clear lessons. On the landing page, the nav lights up the section you're reading, and the header turns solid once you scroll.
- **Responsive by design.** The game header trims itself by width: shortcut keycaps on wide screens, button labels from tablet width up, icons only on a phone. The in-world buttons collapse to a single row of icons on small screens.
- **Type:** Lilita One for game titles, Fredoka for headings and buttons, Nunito for reading, JetBrains Mono for code. Fredoka, Nunito and JetBrains Mono load as variable fonts, one file each for every weight. Headings balance their line breaks, paragraphs avoid a lone last word, and counters use steady-width digits.
- **Motion is short and purposeful**, and turned off for anyone who prefers reduced motion.

Theme tokens and shared components live in `app/globals.css`; subject colours in `lib/theme.ts`.

## Security

Learners write and run real code, so the game keeps that code in a fenced yard:

- **HTML can't run script.** `on…` handlers and `javascript:` links are rejected by the validator with a friendly message, and a second, browser-based sanitizer (`lib/htmlSanitize.ts`) strips anything that could run code before markup reaches the page.
- **Nothing leaves the site.** A Content-Security-Policy, which the level's iframe inherits, blocks requests, images and forms aimed at other sites, so code can't send data anywhere. Frames from other sites are refused too (no clickjacking).
- **Only the real goal wins.** The stage records the goal's identity when a level loads; a level is only cleared with exactly one start and one goal, and that goal unchanged.
- **Saved progress is validated** when it loads, so a corrupted or hand-edited save can't stop the game from starting; if anything does crash, a recovery screen offers to try again or reset progress.
- **The admin login** checks passwords in constant time, signs sessions with HMAC in an `httpOnly`, `SameSite=Strict` cookie, and locks an IP out after repeated wrong guesses.
- **Dependencies** are kept free of known vulnerabilities (`npm audit`).

The JavaScript tab runs the learner's own code by design, in the same origin as the game (the world is measured from it synchronously). Moving that page to a separate origin is the next step for full isolation.

## Tech stack

| Layer | Technology | Used for |
| --- | --- | --- |
| **Framework** | [Next.js](https://nextjs.org) 16 (App Router, Turbopack) | Routing, the landing page and `/play`, production builds |
| **UI** | [React](https://react.dev) 19 | Every screen, panel and overlay |
| **Language** | [TypeScript](https://www.typescriptlang.org) 5 | The whole codebase, including the lesson data |
| **3D rendering** | [Three.js](https://threejs.org) r186 · [React Three Fiber](https://r3f.docs.pmnd.rs) 9 · [drei](https://github.com/pmndrs/drei) 10 | The floating world: blocks, sky, mountain ridges, clouds and islands |
| **Post-processing** | [@react-three/postprocessing](https://github.com/pmndrs/react-postprocessing) 3 | Bloom, ambient occlusion (N8AO), anti-aliasing (SMAA) and vignette |
| **Physics** | Custom box-based platformer controller | Movement, jumping and collisions against the measured page boxes |
| **Code editor** | [CodeMirror](https://codemirror.net) 6 via `@uiw/react-codemirror` | HTML, CSS and JavaScript editing, syntax highlighting, inline errors |
| **JavaScript parsing** | [acorn](https://github.com/acornjs/acorn) · acorn-walk | Syntax checking, loop guards, module rewriting |
| **HTML & CSS checks** | Custom parsers (`htmlParse.ts`, `cssParse.ts`) | Beginner-friendly validation and the lesson rubrics |
| **State** | [Zustand](https://zustand.docs.pmnd.rs) 5 (`persist` middleware) | Game state and saved progress in `localStorage` |
| **Styling** | [Tailwind CSS](https://tailwindcss.com) 4 | Interface styling, theme tokens, the landing page |
| **Fonts** | `next/font` with Google Fonts | Lilita One, plus variable Fredoka, Nunito and JetBrains Mono |
| **Audio** | Web Audio API | Procedural sound effects, with no audio files |
| **Textures** | Canvas 2D | Procedurally drawn surface textures, with no image files |
| **Quality** | ESLint 9 (`eslint-config-next`) | Linting |

**Browser APIs the game relies on:** `getBoundingClientRect`, `getComputedStyle`, `MutationObserver`, `ResizeObserver`, `structuredClone`, and the Fetch `Response` object.

## Getting started

Play the deployed game at **[domain-indol-nine.vercel.app](https://domain-indol-nine.vercel.app)** — nothing to install. To run it yourself:

**Requirements:** Node.js 20.9 or newer, and npm.

```bash
git clone https://github.com/shreyascode11/Domain.git
cd Domain
npm install
npm run dev
```

Open <http://localhost:3000> and choose **Play lesson 1 — free**, or go straight to `/play`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

> **Tip for development:** lessons unlock in order. To open them all, sign in at `/admin` (below), or set `UNLOCK_ALL_LEVELS` to `true` in `lib/store.ts`.

## Admin mode

Signing in at **`/admin`** unlocks every level in that browser, so you can review any lesson without playing through the course. Saved progress isn't changed. Jump straight to a level with `/play?level=57`.

Set two environment variables. Locally, put them in `.env.local` (already ignored by git):

```bash
ADMIN_PASSWORD=choose-a-long-password
ADMIN_SECRET=$(openssl rand -hex 32)   # paste the generated value: 32+ random characters
```

On Vercel, add the same two variables under **Project → Settings → Environment Variables** and redeploy. Without them, `/admin` reports that it isn't set up. Changing `ADMIN_SECRET` signs every admin session out.

## Controls

| Input | Action |
| --- | --- |
| <kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd> | Move |
| <kbd>Space</kbd> | Jump |
| Click into the editor | Stop time while you code (even mid-jump) |
| <kbd>Esc</kbd> | Leave the editor and let time run |
| <kbd>V</kbd> | Switch between 3D and side view |
| <kbd>F</kbd> | Show the flat web page |
| <kbd>R</kbd> | Respawn at the start |
| <kbd>M</kbd> | World map |
| <kbd>B</kbd> | The website you're building |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> | Run JavaScript |
| Right-drag · scroll | Look around · zoom |
| Click a block | Inspect it like DevTools |

## Project structure

```
Domain/
├── app/
│   ├── layout.tsx            Fonts and the root layout
│   ├── page.tsx              Landing page
│   ├── play/page.tsx         The game
│   ├── admin/page.tsx        Admin sign-in (unlocks every level)
│   ├── api/admin/route.ts    Admin session API
│   ├── error.tsx             Recovery screen if anything crashes
│   └── globals.css           Theme tokens and the design system
├── components/
│   ├── PlayClient.tsx        The game screen: world, panels, shortcuts
│   ├── HiddenStage.tsx       The iframe page the world is measured from
│   ├── Scene3D.tsx           Sky, ridges, clouds, islands and post-processing
│   ├── Platform.tsx          Blocks and container frames
│   ├── Player.tsx            Character, camera, controls and the time stop
│   ├── CodeGems.tsx          Gems on every block your edit built or moved
│   ├── CodePanel.tsx         Learn / HTML / CSS / JS tabs and the console
│   ├── MissionCard.tsx       Task, clickable steps, path status and hints above the editor
│   ├── LessonPanel.tsx       Lesson content and hints
│   ├── Inspector.tsx         In-world DevTools
│   ├── Overlays.tsx          Intro, debrief, quiz, map, chapter complete
│   ├── Stars.tsx             The 1–3 star rating
│   ├── SiteBuild.tsx         "Your website grew", My Site, landing showcase
│   ├── SitePreview.tsx       The browser-window site preview
│   ├── TitleScreen.tsx       Landing page
│   ├── AdminLogin.tsx        The /admin form
│   └── WorldMap.tsx          The star-chart course map
├── lib/
│   ├── levels.ts             Chapters, plus the HTML, CSS and Flexbox lessons
│   ├── jsLevels/             The 50 JavaScript lessons and their world kit
│   ├── jsRun.ts              The JavaScript runner
│   ├── layout.ts · stage.ts  Measured elements → world objects
│   ├── physics.ts            Platformer controller and reach constants
│   ├── htmlParse.ts · cssParse.ts   Validation and rubric helpers
│   ├── site.ts · siteJs.ts   The Anthill Bakery site, one piece per lesson
│   ├── store.ts              Game state, saved progress and admin mode
│   ├── htmlSanitize.ts       Strips script from learners' HTML
│   ├── adminSession.ts       Admin password check and signed sessions
│   ├── theme.ts              Subject colours
│   └── audio.ts · textures.ts · biomes.ts   Sound, textures, chapter palettes
└── hooks/                    Keyboard input
```

## Adding a lesson

A lesson is a single object in `lib/levels.ts`, or in `lib/jsLevels/` for JavaScript.

```mermaid
flowchart LR
    A["Write the lesson<br/>explanation, example, steps,<br/>reference, 5 hints, quiz"] --> B["Build the broken level<br/>html · css · js"]
    B --> C["Check the geometry<br/>broken: out of reach<br/>fixed: within reach"]
    C --> D["Write the rubric<br/>what earns gold"]
    D --> E["Add its website piece<br/>site.ts / siteJs.ts"]
```

| Field | Purpose |
| --- | --- |
| `lesson`, `example`, `steps`, `reference` | What the learner reads |
| `hints` | Five rungs: notice, question, narrow, re-teach, reveal |
| `debrief`, `quiz` | The takeaway and a check for understanding |
| `html`, `css`, `js`, `edit` | The starting files, and which one the learner edits |
| `rubric` | Decides whether the solution earns the gold seal |
| `modules`, `api`, `storage` | Optional extras for JavaScript lessons |

## License

© 2026 Shreyas. All rights reserved. See [LICENSE](LICENSE).
