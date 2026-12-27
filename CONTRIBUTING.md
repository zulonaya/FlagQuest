# Contributing & Git Workflow Guide

This document defines the Git setup, branching strategy, commit conventions, and development guidelines for **FlagQuest**.

---

## 1. First-Time Git Setup

If you have not configured Git on your machine yet, set your identity before creating commits:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

Verify your configuration:

```bash
git config --list
```

Clone the repository:

```bash
git clone https://github.com/zulonaya/FlagQuest.git
cd FlagQuest
```

---

## 2. Branching Strategy

- `main` is the stable, deployable branch. Always keep it working cleanly.
- Never push broken changes or unfinished experiments directly to `main`.
- Create a short-lived branch from `main` for every change:

| Prefix | When to Use | Example |
| --- | --- | --- |
| `feat/` | New features or user-facing enhancements | `feat/quiz-region-filter` |
| `fix/` | Bug fixes | `fix/arabic-modal-alignment` |
| `data/` | Country enrichment or regenerated datasets | `data/enrich-asean-flags` |
| `i18n/` | Translation additions or corrections | `i18n/refine-bm-copy` |
| `docs/` | Documentation updates | `docs/update-readme-setup` |
| `style/` | CSS/visual polish without logic changes | `style/mobile-quiz-spacing` |
| `refactor/` | Code restructuring without behavior changes | `refactor/quiz-state-helpers` |
| `chore/` | Maintenance, `.gitignore`, tooling tweaks | `chore/update-gitignore` |

```bash
# Always branch from an up-to-date main
git checkout main
git pull origin main
git checkout -b feat/short-description
```

---

## 3. Commit Message Convention

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<optional scope>): <imperative summary>

[optional body explaining why the change was made]
```

**Guidelines:**
- Keep the subject line concise (ideally `<= 72` characters).
- Use the imperative mood ("add", "fix", "update", not "added" or "fixes").
- Focus each commit on one logical change.
- Commit generated files (`data/countries.json`, `data/questions.json`) together with the `build-data.mjs` change that produced them.

**Common scopes:** `ui`, `quiz`, `map`, `dict`, `i18n`, `data`, `docs`, `build`.

**Examples:**
```text
feat(quiz): add region-specific quiz rounds
fix(map): handle missing coordinates for microstates
data(flags): add stripe count and trivia for Japan and Brazil
i18n(ar): improve quiz verdict phrasing
docs: document local server startup options
```

---

## 4. What to Commit (and What Not To)

**Commit:**
- Source files: `index.html`, `css/styles.css`, `js/*.js`, `build-data.mjs`, `tools/*`
- Assets: `assets/**` (audio, images, logo, Lottie) and README screenshots in `docs/images/`
- Generated data files: `data/countries.json`, `data/questions.json` (so the static site works without a build step)
- Localization strings: `data/locales.json`
- Repository metadata and docs: `.gitignore`, `README.md`, `CONTRIBUTING.md`

**Do NOT commit** (enforced by `.gitignore`):
- `.DS_Store` or OS thumbnail files
- `.vscode/`, `.idea/`, swap/temp files
- `node_modules/`, logs, or `.env*` files

---

## 5. Standard Pull Request Workflow

1. **Make focused edits** on your feature branch.
2. **Keep data diffs intentional**: Only re-run `node build-data.mjs` when modifying data generation or `ENRICHMENT` entries, because `Math.random()` shuffles distractors across `data/questions.json`.
3. **Review your changes** before staging:
   ```bash
   git status
   git diff
   ```
   *(For large diffs in `data/questions.json`, inspect stats with `git diff --stat`.)*
4. **Stage and commit**:
   ```bash
   git add <specific-files>
   git commit -m "type(scope): concise summary"
   ```
5. **Rebase or merge latest `main`** if needed:
   ```bash
   git fetch origin
   git rebase origin/main
   ```
6. **Push your branch and open a Pull Request**:
   ```bash
   git push -u origin <your-branch-name>
   ```
7. **After merge**, clean up your local branch:
   ```bash
   git checkout main
   git pull origin main
   git branch -d <your-branch-name>
   ```

---

## 6. Useful Git Recovery Commands

```bash
# Unstage a file without losing edits
git restore --staged <file>

# Discard unstaged edits in a specific file
git restore <file>

# Amend the last unpushed commit message or add a forgotten file
git commit --amend

# Temporarily save uncommitted work while switching branches
git stash push -m "wip: dictionary filters"
git stash pop

# Inspect compact branch graph
git log --oneline --decorate --graph -n 15
```

> Avoid force-pushing (`git push --force`) to `main`. On personal feature branches after a rebase, prefer `git push --force-with-lease`.

---

## 7. Project-Specific Contribution Rules

### Enriching Flag Data (`build-data.mjs`)
- Verify factual accuracy of stripe counts, symbols, and trivia before committing.
- Include all 6 language keys (`en`, `bm`, `zh`, `es`, `fr`, `ar`) so no user gets mixed-language fallback strings.
- Ensure `showFlagUpfront` remains `false` for any question type whose answer would be spoiled by showing the flag (`identify_by_clue`, `stripes`, `symbol`).

### Editing UI & Translations
- Never hardcode user-facing copy in `index.html` or `js/*.js`; add a key to every language in `data/locales.json` and bind it via `data-i18n`, `data-i18n-placeholder`, `data-i18n-title`, `data-i18n-label` (screen-reader labels), or `t('key')`.
- Use CSS logical properties (`margin-inline`, `inset-inline-end`, `text-align: start`) so Arabic (`dir="rtl"`) stays properly aligned.
- Preserve responsive layouts for viewports `<= 768px`.

---

## 8. Pre-PR Verification Checklist

Before pushing or opening a PR, run the app locally (`python3 tools/serve.py`) and verify:

- [ ] No JavaScript errors or failed local fetches in browser DevTools Console.
- [ ] **Home view**: Spotlight flag, trivia cards, mini-map, and shuffle buttons work.
- [ ] **Dictionary view**: Search, region chips, world map auto-zoom, Reset Zoom, and country modal work.
- [ ] **Quiz overlay**: Starts cleanly, renders mystery cards (`?`) for `showFlagUpfront: false` questions, reveals flag + zoomed map on answer, tracks score, and reaches the summary screen.
- [ ] **Region picker & passport**: each region starts a 10-question round, and a new correct answer adds a stamp that survives a refresh.
- [ ] **Sound**: taps, answers, and music play; mute works and is remembered after a refresh.
- [ ] **Languages & RTL**: Switching to `ar` switches layout direction to RTL cleanly; switching through other languages updates UI copy without missing raw keys.
- [ ] **Mobile width (`<= 768px`)**: Topbar, hero grid, dictionary grid, and quiz options stack cleanly.
- [ ] If `build-data.mjs` was modified, `node build-data.mjs` ran cleanly and updated JSON files are included.
