/* =====================================================================
 * terminal-commands.ts
 * ---------------------------------------------------------------------
 * GIST: Every command the terminal understands, in one list.
 *       Each entry has a description (for "help") and a run() function
 *       that prints lines.
 *
 * ANALOGY: A restaurant menu with a recipe card behind each dish.
 *   - The menu (COMMANDS) lists every dish by name.
 *   - The waiter (terminal.ts) takes your order ("skills"),
 *     finds the recipe card, and hands it to the kitchen.
 *   - Adding a new dish = adding one new card. Nothing else changes.
 *   This pattern is called a "registry".
 *
 * WHY A SEPARATE FILE?
 *   terminal.ts handles the screen (typing, history, animations).
 *   This file handles WHAT each command says. Two jobs, two files.
 *
 * THE CONTEXT OBJECT:
 *   Commands can't reach into the component directly. Instead, each
 *   run() gets a "context": a small toolbox with exactly what it may use
 *   (print, clear, open a link, the data...).
 *   ANALOGY: a hotel key card. It opens the rooms you need, not every door.
 * ===================================================================== */
import { formatCurrency } from '@angular/common';
import { PortfolioData } from '../data/portfolio-data';
import { AddOnId } from '../data/portfolio.models';
import { buildQuote } from '../data/pricing';
import { KeyValue, Line } from './terminal-lines';

/** The two color themes. */
export type Theme = 'green' | 'amber';

/** The toolbox every command receives. */
export interface CommandContext {
  data: PortfolioData;
  print: (...lines: Line[]) => void; // "..." = accepts any number of lines
  clear: () => void;
  theme: () => Theme;
  setTheme: (theme: Theme) => void;
  openUrl: (url: string) => void; // opens a new browser tab
  history: () => readonly string[];
  playGamesIntro: () => void; // the animated cartridge intro lives in terminal.ts
  close: () => void; // closes the terminal pop-over
}

/** One recipe card. */
export interface Command {
  description: string;
  usage?: string; // how to type it, shown in "help" (defaults to the name)
  hidden?: boolean; // hidden commands don't show in "help" (easter eggs!)
  run: (args: string[], ctx: CommandContext) => void;
  /** Suggestions for the Tab key after the command name (optional). */
  complete?: (ctx: CommandContext) => string[];
}

/**
 * Formats a number as dollars with no cents: 1234 → "$1,234".
 * formatCurrency is the plain function behind Angular's currency pipe.
 * Pipes work in templates; in TypeScript code we call the function.
 */
const money = (n: number) => formatCurrency(n, 'en-US', '$', 'USD', '1.0-0');

/** Extra names that point at a real command: typing "about" runs "whoami". */
export const ALIASES: Record<string, string> = {
  about: 'whoami',
  jobs: 'experience',
  work: 'experience',
  ls: 'help',
  '?': 'help',
  cls: 'clear',
  quit: 'exit',
};

/** Places the "open" command can go. A function, because it needs the data. */
function openTargets(data: PortfolioData): Record<string, string> {
  return {
    opsfloa: data.opsfloa.url,
    github: data.profile.github,
    linkedin: data.profile.linkedin,
    arcade: data.arcadeUrl,
  };
}

/** The add-on flags "pricing" understands, e.g. --qbo. */
const ADD_ON_FLAGS: AddOnId[] = ['qbo', 'planroom', 'takeoff'];

// =====================================================================
// THE MENU: name → recipe card.
// Record<string, Command> = "an object whose keys are text and whose
// values are Commands". Like a dictionary: look up a word, get its entry.
// =====================================================================
export const COMMANDS: Record<string, Command> = {
  // ── help ───────────────────────────────────────────────────────────
  help: {
    description: 'list every command',
    run: (_args, { print }) => {
      // Object.entries turns { help: {...}, whoami: {...} } into
      // [['help', {...}], ['whoami', {...}]] so we can loop over it.
      // The "_args" name with an underscore means "I'm not using this".
      const rows: KeyValue[] = Object.entries(COMMANDS)
        .filter(([, cmd]) => !cmd.hidden)
        .map(([name, cmd]) => ({ key: cmd.usage ?? name, value: cmd.description }));
      print(
        { kind: 'heading', text: 'Available commands' },
        { kind: 'table', rows },
        { kind: 'text', tone: 'muted', text: 'Tab completes · ↑/↓ walks history · Ctrl+L clears' },
        { kind: 'text', tone: 'muted', text: 'Esc or ` closes the terminal.' },
      );
    },
  },

  // ── whoami ─────────────────────────────────────────────────────────
  whoami: {
    description: 'who I am, in one screen (alias: about)',
    run: (_args, { data, print }) => {
      const now = data.jobs[0]; // the newest job comes first
      const edu = data.education;
      print(
        { kind: 'heading', text: data.profile.name },
        { kind: 'text', tone: 'accent', text: `${data.profile.headline} · ${data.profile.focus}` },
        { kind: 'text', text: data.profile.summary },
        {
          kind: 'table',
          rows: [
            { key: 'location', value: data.profile.location },
            { key: 'experience', value: `${data.yearsExperience} years (since ${data.profile.careerStartYear})` },
            // `${a ? b : ''}` = add the client only when there is one.
            { key: 'currently', value: `${now.role}, ${now.company}${now.client ? ` → ${now.client}` : ''}` },
            { key: 'building', value: 'OpsFloa, a live operations SaaS (type: opsfloa)' },
            { key: 'arcade', value: `${data.games.length} browser party games built with AI (type: games)` },
            { key: 'education', value: `${edu.degree}, ${edu.school} (${edu.year})` },
          ],
        },
      );
    },
  },

  // ── skills ─────────────────────────────────────────────────────────
  skills: {
    description: 'the toolbox, grouped like my résumé',
    run: (_args, { data, print }) => {
      print(
        { kind: 'heading', text: 'Skills' },
        {
          kind: 'table',
          rows: data.skillGroups.map((group) => ({ key: group.name, value: group.skills.join(' · ') })),
        },
      );
    },
  },

  // ── experience ─────────────────────────────────────────────────────
  experience: {
    description: 'work history, newest first (alias: jobs)',
    run: (_args, { data, print }) => {
      print(
        { kind: 'heading', text: `Experience · ${data.yearsExperience} years` },
        // One "job" line per job. The template formats the dates with
        // Angular's date pipe and our tenure pipe.
        ...data.jobs.map((job): Line => ({ kind: 'job', job })),
        { kind: 'heading', text: 'Freelance' },
        {
          kind: 'list',
          items: data.sideProjects.map((p) => `${p.name} (${p.place}, ${p.year}): ${p.summary}`),
        },
      );
    },
  },

  // ── opsfloa: the big one ───────────────────────────────────────────
  opsfloa: {
    description: 'the SaaS I built and run: what it does and how it earns',
    run: (_args, { data, print }) => {
      const ops = data.opsfloa;
      print(
        { kind: 'heading', text: `OpsFloa · ${ops.tagline}` },
        { kind: 'text', text: ops.pitch },

        { kind: 'heading', text: 'By the numbers' },
        {
          kind: 'table',
          // 3200 + '+' → "3,200+"; toLocaleString adds the comma.
          rows: ops.stats.map((s) => ({
            key: `${s.value.toLocaleString('en-US')}${s.suffix}`,
            value: `${s.label} (${s.detail})`,
          })),
        },
        { kind: 'text', tone: 'muted', text: `Counted from the OpsFloa repository, ${ops.statsAsOf}.` },

        { kind: 'heading', text: `What it runs · ${ops.modules.length} modules` },
        { kind: 'list', items: ops.modules.map((m) => `${m.icon}  ${m.name}: ${m.summary}`) },

        { kind: 'heading', text: 'How it makes money' },
        {
          kind: 'text',
          text: 'A subscription business on Stripe. The free plan brings small crews in, growing crews move up, and add-ons raise what each account is worth.',
        },
        {
          kind: 'table',
          rows: [
            ...data.plans.map((p) => ({
              key: p.name,
              value: `${p.monthly === 0 ? 'free' : `${money(p.monthly)}/mo`} · ${p.pitch}`,
            })),
            ...data.addOns.map((a) => ({ key: `+ ${a.name}`, value: `${money(a.monthly)}/mo · ${a.summary}` })),
          ],
        },
        { kind: 'text', tone: 'accent', text: ops.valueCompare },
        { kind: 'text', text: ops.replaces },

        { kind: 'heading', text: 'Built with AI, held to production standards' },
        { kind: 'text', text: ops.aiStory },
        { kind: 'list', tone: 'ok', items: ops.engineering.map((e) => `✓ ${e}`) },
        { kind: 'text', tone: 'muted', text: `stack: ${ops.stack.join(' · ')}` },

        { kind: 'link', label: 'opsfloa.com ↗', url: ops.url, note: '14-day free trial, no credit card' },
        { kind: 'text', tone: 'muted', text: "Price a crew yourself: try 'pricing 25 --qbo --takeoff'" },
      );
    },
  },

  // ── pricing ────────────────────────────────────────────────────────
  pricing: {
    description: 'quote OpsFloa for a crew, with the real pricing rules',
    usage: 'pricing <crew> [--qbo] [--planroom] [--takeoff] [--yearly]',
    complete: () => ['--qbo', '--planroom', '--takeoff', '--yearly'],
    run: (args, { data, print }) => {
      // The crew size is the first argument made only of digits.
      // /^\d+$/ is a "regular expression": a pattern meaning
      // "start (^), one or more digits (\d+), end ($)".
      const crewArg = args.find((a) => /^\d+$/.test(a));
      if (!crewArg) {
        print(
          { kind: 'text', tone: 'warn', text: 'usage: pricing <crew> [--qbo] [--planroom] [--takeoff] [--yearly]' },
          { kind: 'text', tone: 'muted', text: 'example: pricing 25 --qbo --takeoff' },
        );
        return;
      }

      // "--QBO" → "qbo". Then split into known add-ons, --yearly, and typos.
      const flags = args.filter((a) => a.startsWith('--')).map((f) => f.slice(2).toLowerCase());
      // (f): f is AddOnId = a "type guard": it tells TypeScript that
      // anything this filter keeps really is an AddOnId.
      const wanted = flags.filter((f): f is AddOnId => (ADD_ON_FLAGS as string[]).includes(f));
      const yearly = flags.includes('yearly');
      const unknown = flags.filter((f) => f !== 'yearly' && !(ADD_ON_FLAGS as string[]).includes(f));

      // The same math the home page's calculator uses (data/pricing.ts).
      const q = buildQuote(Number(crewArg), wanted, data.plans, data.addOns);

      const lines: Line[] = [
        { kind: 'heading', text: `OpsFloa quote · ${q.crew} ${q.crew === 1 ? 'person' : 'people'}` },
        {
          kind: 'table',
          rows: [
            { key: 'best fit', value: q.plan.name },
            ...q.lines.map((l) => ({ key: l.label, value: `${money(l.monthly)}/mo` })),
          ],
        },
        yearly
          ? {
              kind: 'text',
              tone: 'accent',
              text: `total: ${money(q.yearlyTotal)} per year (saves ${money(q.yearlySavings)} vs. monthly)`,
            }
          : { kind: 'text', tone: 'accent', text: `total: ${money(q.monthlyTotal)} per month` },
      ];
      if (q.monthlyTotal > 0) {
        const perPerson = formatCurrency(q.monthlyTotal / q.crew, 'en-US', '$', 'USD', '1.2-2');
        lines.push({ kind: 'text', tone: 'muted', text: `≈ ${perPerson} per person, per month` });
      } else {
        lines.push({ kind: 'text', tone: 'muted', text: 'Free for small crews. No credit card.' });
      }
      // .map turns each note string into a muted text line.
      lines.push(...q.notes.map((n): Line => ({ kind: 'text', tone: 'muted', text: `note: ${n}` })));
      if (unknown.length) {
        lines.push({
          kind: 'text',
          tone: 'warn',
          text: `ignored: ${unknown.map((u) => `--${u}`).join(' ')}. Flags: --qbo --planroom --takeoff --yearly`,
        });
      }
      print(...lines);
    },
  },

  // ── games ──────────────────────────────────────────────────────────
  games: {
    description: 'load the arcade: AI-built party games for your phone',
    run: (_args, { playGamesIntro }) => playGamesIntro(),
  },

  // ── play ───────────────────────────────────────────────────────────
  play: {
    description: 'open a game in a new tab',
    usage: 'play <game>',
    complete: ({ data }) => data.games.map((g) => g.id),
    run: (args, { data, print, openUrl }) => {
      // Accept the id ("railroutes") or the name ("Rail Routes").
      // Lowercase and remove spaces/symbols from both sides, then compare.
      const wanted = args.join('').toLowerCase().replace(/[^a-z0-9]/g, '');
      const game = data.games.find(
        (g) => g.id === wanted || g.name.toLowerCase().replace(/[^a-z0-9]/g, '') === wanted,
      );
      if (!game) {
        print(
          { kind: 'text', tone: wanted ? 'error' : 'warn', text: wanted ? `no game called "${args.join(' ')}"` : 'usage: play <game>' },
          { kind: 'text', tone: 'muted', text: `games: ${data.games.map((g) => g.id).join(' · ')}` },
        );
        return;
      }
      openUrl(game.url);
      print(
        { kind: 'text', tone: 'ok', text: `${game.emoji} launching ${game.name} in a new tab…` },
        { kind: 'link', label: `${game.name} ↗`, url: game.url, note: 'if nothing opened, click here' },
      );
    },
  },

  // ── contact ────────────────────────────────────────────────────────
  contact: {
    description: 'how to reach me',
    run: (_args, { data, print }) => {
      const p = data.profile;
      print(
        { kind: 'heading', text: "Let's build something" },
        {
          kind: 'table',
          rows: [
            { key: 'email', value: p.email, url: `mailto:${p.email}` },
            { key: 'linkedin', value: 'linkedin.com/in/david-norman', url: p.linkedin },
            { key: 'github', value: 'github.com/DWNorman47', url: p.github },
            { key: 'résumé', value: 'David-Norman-Resume.pdf', url: p.resumeUrl, download: true },
          ],
        },
        { kind: 'text', tone: 'muted', text: "psst: try 'sudo hire-david'" },
      );
    },
  },

  // ── resume ─────────────────────────────────────────────────────────
  resume: {
    description: 'download my résumé (PDF)',
    run: (_args, { data, print }) => {
      print({ kind: 'link', label: 'David-Norman-Resume.pdf', url: data.profile.resumeUrl, download: true, note: 'click to download' });
    },
  },

  // ── open ───────────────────────────────────────────────────────────
  open: {
    description: 'open a site in a new tab',
    usage: 'open opsfloa|github|linkedin|arcade',
    complete: ({ data }) => Object.keys(openTargets(data)),
    run: (args, { data, print, openUrl }) => {
      const targets = openTargets(data);
      const name = (args[0] ?? '').toLowerCase();
      const url = targets[name];
      if (!url) {
        print({ kind: 'text', tone: 'warn', text: `usage: open ${Object.keys(targets).join('|')}` });
        return;
      }
      openUrl(url);
      print({ kind: 'link', label: `${url} ↗`, url, note: 'opened in a new tab' });
    },
  },

  // ── history ────────────────────────────────────────────────────────
  history: {
    description: 'commands you have typed',
    run: (_args, { history, print }) => {
      const past = history();
      print(
        past.length
          ? { kind: 'list', items: past.map((cmd, i) => `${String(i + 1).padStart(3)}  ${cmd}`) }
          : { kind: 'text', tone: 'muted', text: 'no history yet' },
      );
    },
  },

  // ── clear ──────────────────────────────────────────────────────────
  clear: {
    description: 'wipe the screen (Ctrl+L)',
    run: (_args, { clear }) => clear(),
  },

  // ── theme ──────────────────────────────────────────────────────────
  theme: {
    description: 'switch colors',
    usage: 'theme green|amber',
    complete: () => ['green', 'amber'],
    run: (args, { theme, setTheme, print }) => {
      const choice = (args[0] ?? '').toLowerCase();
      if (choice === 'green' || choice === 'amber') {
        setTheme(choice);
        print({ kind: 'text', tone: 'ok', text: `theme set to ${choice}` });
      } else {
        print({ kind: 'text', tone: 'warn', text: `current theme: ${theme()}. usage: theme green|amber` });
      }
    },
  },

  // ── exit ───────────────────────────────────────────────────────────
  exit: {
    description: 'close the terminal (Esc or ` works too)',
    run: (_args, { close }) => close(),
  },

  // ── sudo (hidden easter egg) ───────────────────────────────────────
  sudo: {
    hidden: true,
    description: 'run a command as the superuser',
    run: (args, { data, print }) => {
      const what = args.join(' ').toLowerCase();
      if (what === 'hire-david' || what === 'hire david') {
        print(
          { kind: 'text', tone: 'muted', text: '[sudo] password for guest: ********' },
          { kind: 'text', tone: 'ok', text: 'Permission granted. Excellent decision.' },
          {
            kind: 'table',
            rows: [
              { key: 'next step', value: data.profile.email, url: `mailto:${data.profile.email}` },
              { key: 'or', value: 'LinkedIn', url: data.profile.linkedin },
              { key: 'résumé', value: 'David-Norman-Resume.pdf', url: data.profile.resumeUrl, download: true },
            ],
          },
        );
      } else if (!what) {
        print({ kind: 'text', tone: 'warn', text: 'usage: sudo <command>' });
      } else {
        print({
          kind: 'text',
          tone: 'error',
          text: 'guest is not in the sudoers file. This incident will be reported. (Only "sudo hire-david" works.)',
        });
      }
    },
  },
};

/**
 * Finds the command name closest to a typo, for "did you mean…?".
 * Uses "edit distance": how many single-letter changes turn one word
 * into another. "skils" → "skills" is 1 change (add an "l").
 * Returns null if nothing is close enough.
 */
export function closestCommand(typed: string): string | null {
  const names = [...Object.keys(COMMANDS).filter((n) => !COMMANDS[n].hidden), ...Object.keys(ALIASES)];
  let best: string | null = null;
  let bestDistance = Infinity;
  for (const name of names) {
    const d = editDistance(typed, name);
    if (d < bestDistance) {
      best = name;
      bestDistance = d;
    }
  }
  // Allow 1 typo for short words, 2 for longer ones.
  return bestDistance <= (typed.length > 4 ? 2 : 1) ? best : null;
}

/**
 * Edit distance (Levenshtein), the classic way.
 * ANALOGY: a word ladder puzzle (CAT → COT → DOT → DOG),
 * where we count the fewest rungs between two words.
 * row[j] holds the distance between the first i letters of a
 * and the first j letters of b. We fill it in one row at a time.
 */
function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const swap = a[i - 1] === b[j - 1] ? 0 : 1;
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + swap); // delete, insert, swap
    }
    row = next;
  }
  return row[b.length];
}
