# David Norman · Portfolio (Angular 22)

**Live site: https://dwnorman47.github.io/davidnorman-portfolio/**

My portfolio as one Angular app with five switchable looks:

| # | Version | Idea |
|---|---|---|
| 1 | Classic | The clean, professional one-pager (the base). |
| 2 | Terminal | Explore by typing commands. |
| 3 | Ops Dashboard | My career as an OpsFloa-style operations dashboard. |
| 4 | Arcade | Press start: my career as a game, plus the real game gallery. |
| 5 | The Daily Build | A newspaper front page. |

Every version reads the same data from `src/app/data/portfolio-data.ts`, features OpsFloa (with a live pricing calculator), and opens the AI-built game gallery with its own animated intro.

The code is commented for learning. **Start with [CODE-TOUR.md](CODE-TOUR.md).**

```powershell
npm start
```

Built with Angular 22: standalone components, signals, Signal Forms, the new control flow (`@if`, `@for`, `@switch`, `@defer`), lazy-loaded routes, and zoneless change detection.

Every push to `main` runs the tests, builds the site, and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).
