# Code Tour: how to read this portfolio

This site is one Angular app with five looks. Every look reads the same data, and a button bar on top switches between them.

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
| `npm test` | Runs the automated tests (pricing math + app start-up). |
| `npm run build` | Makes the final website files in `dist/david-portfolio/browser/`. |

---

## Reading order

### 1. How the app starts

1. `src/index.html`: the one real HTML page. Almost empty.
2. `src/main.ts`: turns the key. Starts Angular.
3. `src/app/app.config.ts`: switches on the router and its extras.
4. `src/app/app.routes.ts`: which web address shows which version.
5. `src/app/app.ts` + `app.html`: the root. Button bar on top, version below.

### 2. The data (start here when you want to change words)

6. `src/app/data/portfolio.models.ts`: the shapes (blank forms).
7. `src/app/data/portfolio-data.ts`: **every word and number on the site.**
8. `src/app/data/versions.ts`: the list of versions (the channel guide).
9. `src/app/data/pricing.ts`: the OpsFloa price math.
10. `src/app/data/pricing.spec.ts`: tests that check that math.

### 3. Shared building blocks

11. `src/app/shared/version-bar/`: the button bar (routerLink, keyboard shortcuts).
12. `src/app/shared/reveal.ts`: fade-in on scroll (a directive).
13. `src/app/shared/count-up.ts`: numbers that roll up (a directive).
14. `src/app/shared/tenure-pipe.ts`: "1 yr 5 mos" from two dates (a pipe).
15. `src/app/shared/pricing-calculator/`: the OpsFloa calculator (Signal Forms).
16. `src/app/shared/game-card/`: one game card (an input).
17. `src/app/shared/game-lobby-intro/`: the animated game intro (timers, @switch, viewChild).

### 4. The five versions

18. `src/app/versions/classic/`: **the base.** Read this one first.
19. `src/app/versions/terminal/`: type commands (keyboard events, a command list).
20. `src/app/versions/dashboard/`: OpsFloa-style dashboard (panels, live clock, revenue simulator).
21. `src/app/versions/arcade/`: career as a game (title screen, level map).
22. `src/app/versions/newspaper/`: a front page (columns, spinning headline).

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
| **Router** | Swaps versions based on the web address. | A TV remote. |
| **Lazy loading** | Downloads a version only when you open it. | Cooking a dish when it's ordered. |
| **@if / @for / @switch** | Show, repeat, or pick blocks of HTML. | A traffic light, a cookie cutter, a train-track switch. |
| **@defer** | Loads a part of the page later (e.g. when scrolled to). | Dessert comes after the main course. |
| **Signal Forms** | Form inputs tied to a signal, both ways. | A walkie-talkie pair. |

### Template syntax cheat sheet

| You see | It means |
|---|---|
| `{{ value }}` | Show this value as text. |
| `[property]="code"` | Set a property from code. |
| `(event)="code"` | Run code when this happens (click, keydown...). |
| `[class.active]="isOn"` | Add the class `active` only when `isOn` is true. |
| `[style.--accent]="color"` | Set a CSS variable from code. |
| `routerLink="/arcade"` | A link the router handles (no page reload). |
| `&#123;` `&#125;` `&#64;` | A literal `{`, `}`, `@` in template text (Angular treats the real ones as code). |

---

## Common changes

**Change any text, job, skill, game, or price**
Edit `src/app/data/portfolio-data.ts`. All five versions update.

**Add a game**
Copy one entry in the `games` list in `portfolio-data.ts` and change it.

**Add a version**
1. Make a folder in `src/app/versions/` with a component.
2. Add one entry to `src/app/data/versions.ts`.
The button bar and the routes both read that list.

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
- GitHub Pages only serves real files. Opening `/arcade` directly would 404, so the workflow copies `index.html` to `404.html`. Angular loads anyway and shows the right version.
