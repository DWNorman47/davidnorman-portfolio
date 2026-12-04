# Code Tour: how to read this portfolio

This site is one Angular page. A nav bar sits on top, the page scrolls through each section, and a bonus terminal drops down over the page when someone clicks `❯_` or presses the `` ` `` key.

Read the files in the order below. Each file starts with a **GIST** (what it does) and an **ANALOGY** (what it's like in real life).

---

## Run it

```powershell
npm start
```

Then open http://localhost:4200. The page reloads by itself when you save a file.

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the automated tests (pricing math, app start-up, the terminal shortcut). |
| `npm run build` | Makes the final website files in `dist/david-portfolio/browser/`. |

---

## Reading order

### 1. How the app starts

1. `src/index.html`: the one real HTML page. Almost empty.
2. `src/main.ts`: turns the key. Starts Angular.
3. `src/app/app.config.ts`: switches on the router and its extras.
4. `src/app/app.routes.ts`: one page, plus a rule that sends old or mistyped links home.
5. `src/app/app.ts` + `app.html`: the root. Nav bar, the page, and the terminal pop-over (`@defer`, `animate.enter`/`animate.leave`, keyboard shortcuts).

### 2. The data (start here when you want to change words)

6. `src/app/data/portfolio.models.ts`: the shapes (blank forms).
7. `src/app/data/portfolio-data.ts`: **every word, number, and screenshot path on the site.**
8. `src/app/data/pricing.ts`: the OpsFloa price math.
9. `src/app/data/pricing.spec.ts`: tests that check that math.

### 3. Shared building blocks

10. `src/app/shared/site-nav/`: the top bar (routerLink + fragment, a shared service).
11. `src/app/shared/browser-frame/`: a browser window around a screenshot (content projection, `<ng-content>`).
12. `src/app/shared/reveal.ts`: fade-in on scroll (a directive).
13. `src/app/shared/count-up.ts`: numbers that roll up (a directive).
14. `src/app/shared/tenure-pipe.ts`: "1 yr 5 mos" from two dates (a pipe).
15. `src/app/shared/pricing-calculator/`: the OpsFloa calculator (Signal Forms).
16. `src/app/shared/game-card/`: one game card (an input, an optional screenshot).
17. `src/app/shared/game-lobby-intro/`: the animated game intro (timers, @switch, viewChild).

### 4. The page

18. `src/app/home/`: **the whole page**, top to bottom. The OpsFloa section is a five-step case study with a screenshot tour.

### 5. The bonus terminal

19. `src/app/terminal/terminal-launcher.ts`: the shared on/off switch (a service with a read-only signal).
20. `src/app/terminal/terminal-lines.ts`: the kinds of lines the terminal can print.
21. `src/app/terminal/terminal-commands.ts`: every command and what it prints.
22. `src/app/terminal/terminal.ts` + `.html`: the screen (typing, history, Tab completion, animations).

---

## Angular words, in plain English

| Word | What it is | Everyday picture |
|---|---|---|
| **Component** | A piece of the page: a class + HTML + CSS. | A LEGO brick that comes with its own paint. |
| **Template** | A component's HTML. | The brick's shape. |
| **Decorator** (`@Component`, `@Service`) | A label on a class that tells Angular what it is. | A name tag at a party. |
| **Service** | A class that holds shared data or logic. | The office coffee machine everyone shares. |
| **inject()** | Asks Angular for a shared thing. | "Can someone pass me the coffee?" |
| **Signal** | A value that tells the screen when it changes. | A doorbell: it rings when someone arrives. |
| **computed()** | A value worked out from other signals. Updates itself. | A spreadsheet formula cell. |
| **effect()** | Code that re-runs when the signals it reads change. | A motion-sensor light. |
| **input()** | A value a parent passes into a component. | A function argument, or a slot in a vending machine. |
| **Directive** | Extra behavior stuck onto an existing element. | A sticker that gives a superpower. |
| **Pipe** | Formats a value in the template: `value \| date`. | A coffee filter. Same coffee, nicer cup. |
| **Router** | Picks the page from the web address, and scrolls to #sections. | A shop's directory sign. |
| **Lazy loading** | Downloads a piece of the app only when it's needed. | Cooking a dish when it's ordered. |
| **@if / @for / @switch** | Show, repeat, or pick blocks of HTML. | A traffic light, a cookie cutter, a train-track switch. |
| **@defer** | Loads a part of the page later: when scrolled to, clicked, or opened. | Dessert comes after the main course. |
| **Content projection** | A component shows whatever you put between its tags (`<ng-content />`). | A picture frame: same frame, any photo. |
| **animate.enter / leave** | Adds a CSS class when an element appears or disappears, so it can animate. | A stage curtain that closes before the set comes down. |
| **Signal Forms** | Form inputs tied to a signal, both ways. | A walkie-talkie pair. |

### Template syntax cheat sheet

| You see | It means |
|---|---|
| `{{ value }}` | Show this value as text. |
| `[property]="code"` | Set a property from code. |
| `(event)="code"` | Run code when this happens (click, keydown...). |
| `[class.active]="isOn"` | Add the class `active` only when `isOn` is true. |
| `[style.--accent]="color"` | Set a CSS variable from code. |
| `routerLink="/" fragment="opsfloa"` | A link the router handles: jump to the section with `id="opsfloa"`. |
| `&#123;` `&#125;` `&#64;` | A literal `{`, `}`, `@` in template text (Angular treats the real ones as code). |

---

## Common changes

**Change any text, job, skill, game, or price**
Edit `src/app/data/portfolio-data.ts`. The page and the terminal both update.

**Add a game**
Copy one entry in the `games` list in `portfolio-data.ts` and change it. For a screenshot, put a 640×360 image in `public/shots/games/` and set `shot` to its path.

**Swap an OpsFloa screenshot**
Put the new image in `public/shots/opsfloa/`, then update its entry in `heroShot` or `screenshots` in `portfolio-data.ts` (the path, and the real width and height in pixels).

**Add a terminal command**
Add one entry to `COMMANDS` in `src/app/terminal/terminal-commands.ts`. `help` and Tab completion pick it up on their own.

**Swap the résumé**
Replace `public/David-Norman-Resume.pdf` (keep the same name).

---

## How it gets online

The site lives at **https://dwnorman47.github.io/davidnorman-portfolio/**. The code lives in the GitHub repo `DWNorman47/davidnorman-portfolio`.

To update the live site, commit and push:

```powershell
git add -A
```

```powershell
git commit -m "Describe your change"
```

```powershell
git push
```

What happens next:
- GitHub runs `.github/workflows/deploy.yml` on its own computer.
- It installs, runs the tests, builds, and publishes. About 2 minutes.
- If a test fails, the old site stays up. Nothing broken goes live.
- Watch it in the repo's **Actions** tab.

Two details worth knowing:
- GitHub serves this repo in a sub-folder named after it: `/davidnorman-portfolio/`. The workflow builds with `--base-href /davidnorman-portfolio/`, so links and routes start from that folder. On your PC (`npm start`) the base stays `/`. If you ever rename the repo, change that one line in the workflow too.
- GitHub Pages only serves real files. Opening an address like `/arcade` (an old link from the five-version site) would 404, so the workflow copies `index.html` to `404.html`. Angular loads anyway, and the router sends the visitor to the home page.
