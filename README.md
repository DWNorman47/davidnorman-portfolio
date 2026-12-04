# David Norman · Portfolio (Angular 22)

**Live site: https://dwnorman47.github.io/davidnorman-portfolio/**

My portfolio as a one-page Angular app:

- **Who I am**, my experience, and my skills.
- **OpsFloa**, the operations SaaS I built and run, told as a case study with real screenshots: the problem, what I built, the proof, how it makes money (with a live pricing calculator), and how AI helped.
- **My AI-built party games**, opened by an animated "lobby" intro.
- **A bonus terminal.** Click `❯_` in the top bar or press the `` ` `` key, then type `help`.

All the words, numbers, and screenshot paths live in one file: `src/app/data/portfolio-data.ts`.

The code is commented for learning. **Start with [CODE-TOUR.md](CODE-TOUR.md).**

```powershell
npm start
```

Built with Angular 22: standalone components, signals, Signal Forms, the new control flow (`@if`, `@for`, `@switch`, `@let`, `@defer`), `animate.enter`/`animate.leave`, content projection, and zoneless change detection.

Every push to `main` runs the tests, builds the site, and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).
