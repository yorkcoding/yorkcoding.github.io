# yorkcoding.github.io

Personal portfolio of Nicholas (Nick) York, served by GitHub Pages from `main` (repo root) at https://yorkcoding.github.io/.

**Readers:** recruiters and hiring managers for new-grad machine learning engineering, ML research, AI engineering and data science roles. Within about ten seconds they should see who Nick is, that he's open to work, and his best projects, and be one click from his resume, GitHub, LinkedIn and email.

## Rules

- **Use only facts already on the site, in `resume.pdf`, or confirmed by Nick.** Never invent numbers, dates, links, repos or claims. If something is unknown (an exact month, a URL), leave it out and ask.
- **Keep the wording honest.** Describe status exactly as it is: a paper "in preparation" stays "in preparation", "in progress" stays "in progress", and team projects say they were team projects. Never name a venue a paper hasn't actually gone to.
- **Never put a phone number on the site.** `resume.pdf` is the public copy without one. Before committing a new `resume.pdf`, check that it has no phone number.
- **Never commit** a resume under its original filename (`.gitignore` blocks `Nicholas_York_Resume*.pdf`) or the full-size photo (`headshot.jpg` / `headshot.jpeg` are ignored; the site uses `headshot.webp`).
- Show only the M.Eng. GPA.
- **No build step and no framework.** Plain HTML, one CSS file, one small vanilla JS file. No analytics, cookies or trackers, no runtime GitHub API calls, no CDNs or icon fonts.
- **Git:** normal commits on `main`. Stage files by name, never `git add -A`. Never force-push or rewrite history. Commit and push only after Nick says so.
- **Preview before asking for approval:** run `python -m http.server 8000` in the repo root and check desktop and phone (390 px) widths in light and dark mode, including the theme toggle.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole page: top bar, hero, News, Projects, Experience, Education, Skills, Contact footer. Experience, Education and Skills are written directly in the HTML. |
| `styles.css` | All styles, shared with write-up pages. Colors are CSS variables at the top. |
| `main.js` | Theme toggle, copy-email, active-section highlight, News and Projects rendering, project filters and charts, and the decorative vine. Each part does nothing if its elements are missing, so write-up pages can load it. |
| `projects.json` | Every project; the page renders cards from it. |
| `news.json` | The News list. |
| `headshot.webp` | 600×600 web copy of the photo, cropped around the face. |
| `resume.pdf` | Public resume (no phone number). |
| `favicon.svg`, `og-image.png` | "NY" favicon; the 1200×630 link-preview card, which shows "Open to work · Graduating May 2027". |
| `images/` | Project screenshots and write-up figures (create it when the first one is added). |
| `writeups/` | One HTML page per write-up (create it when the first one is added). |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is. |

## Page notes

- **Open to work.** "Open to work · Graduating May 2027" appears as the pill above the name, as a compact pill in the desktop top bar, in the `<title>`, the meta description, the Open Graph/Twitter tags and `og-image.png`. When this changes, update all of them; the OG image is a 1200×630 PNG rendered from a small HTML card.
- **Theme.** The page follows the system light/dark setting until the visitor uses the sun/moon toggle. The choice is stored in `localStorage` under `theme` and applied by an inline script in `<head>` before first paint. Dark colors are defined in **two identical blocks** in `styles.css` (system dark, and `data-theme="dark"`); edit both together. The vine and the charts use the same variables, so they follow the theme automatically.
- **Accent.** Leaf green, `#3d6b35` light and `#8dc282` dark; both meet WCAG AA on every background they're used on. Check contrast if you change them.
- **Vine.** A decorative SVG in the left margin, `aria-hidden` and `pointer-events: none`. It is sized to the gap left of the content (so it never overlaps text), starts below the top bar, grows with scroll, unfurls a leaf beside each numbered section heading, is shown fully grown under `prefers-reduced-motion`, and is hidden when the margin is under 60 px (phones and tablets).
- **Top bar.** Links: Projects, Experience, Education, Skills, Resume. The link for the section in view is highlighted (IntersectionObserver). `[id] { scroll-margin-top }` keeps headings clear of the bar. On phones the icons hide and the links scroll sideways.

## Extended bio

The bio is in `index.html`, inside `<div class="bio">`. The first paragraph is the approved About text. Add more `<p>` paragraphs at the marker:

```html
<!-- EXTENDED BIO: add paragraphs here -->
```

Plain first person, no buzzwords ("passionate", "leverage"); Nick reviews every bio change.

## Adding a news entry

Add an object to `news.json`:

```json
{ "date": "2026-12", "text": "One sentence about what happened.", "link": "https://optional-link" }
```

- `date` is `YYYY-MM`. If the month isn't known, ask Nick; don't guess. When he doesn't know it either, use a season as he gives it, e.g. `"Fall 2025"` (shown as written; sorted as the middle of that season).
- `link` is optional; when set, the text becomes a link.
- Order in the file doesn't matter: the page sorts newest first (entries with the same date keep file order). It shows the latest 5 and adds a "Show all" button when there are more.
- Use only facts that are already on the site or that Nick confirms.

## Adding a project

**Workflow:** Nick gives a repo name. Read that repo's README and code on GitHub, draft a `projects.json` entry that claims only what the repo supports, show it to Nick to confirm any numbers, then commit and push once he approves.

Array order in `projects.json` is display order. Fields:

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | |
| `area` | yes | A list of one or more filter areas: `LLMs & Agents`, `ML & Evaluation`, `Systems & Tooling`, `Full-Stack`, e.g. `["LLMs & Agents", "ML & Evaluation"]`. Shown above the title; the project appears under each of its areas' filter buttons. A new value adds a new filter button automatically; prefer existing ones. |
| `dates` | yes | As written on the resume, e.g. `Sep 2026 – Dec 2026`. |
| `status` | yes | `"complete"` or `"in progress"` (shown as a badge). |
| `tech` | yes | Array, shown as tags. |
| `summary` | yes | One sentence. |
| `highlights` | yes | 1 to 3 bullets. |
| `featured` | yes | `true`: a full card. `false`: a compact row under "More projects". |
| `repo` | no | Repo name under github.com/yorkcoding; the title and a "Code on GitHub" link point to it. |
| `link` | no | Any other URL (paper, demo); adds "Read more". |
| `team` | no | e.g. `"4-person team"`, so team projects say so. |
| `award` | no | Shown as a highlighted badge. |
| `chart` | no | Small bar chart; see below. |
| `image` | no | Path to a screenshot, e.g. `"images/tgkit.webp"`. **Replaces the chart.** |
| `imageAlt` | no | Alt text for `image`; defaults to "Screenshot of <title>". |
| `writeup` | no | A slug such as `"tgkit"`. Adds "Read the write-up →" linking to `writeups/tgkit.html`. Set it only once that page exists. |

**Charts** must be honest:

```json
"chart": {
  "title": "Brier score on held-out questions (lower is better)",
  "bars": [
    { "label": "Coin-flip baseline", "value": 0.25, "text": "0.250" },
    { "label": "Final model", "value": 0.124, "text": "0.124", "highlight": true }
  ]
}
```

- Use only numbers already in that project's text on the site. Bars always start at zero.
- `max` is optional. Set it when there's a natural full scale (100 for percentages, the total for counts); otherwise the largest value is the full scale.
- `text` is the visible value label and must include the unit (`37.8%`, `21 of 30 files`). Keep it under about 15 characters so it fits the value column.
- `highlight: true` draws the bar in the accent color (Nick's result); other bars are gray.
- Say in the title what is measured and, when it matters, which direction is better.

For parts of one whole (e.g. how a set of files broke down), use a single stacked bar:

```json
"chart": {
  "type": "stacked",
  "title": "30 real-world files: most flagged files were hairline cracks with accurate geometry",
  "segments": [
    { "label": "Passed every check", "value": 9, "text": "9 files", "tone": "good" },
    { "label": "Hairline cracks, ≤0.21% volume error", "value": 14, "text": "14 files", "tone": "mild" },
    { "label": "Other issues", "value": 7, "text": "7 files", "tone": "other" }
  ]
}
```

- The bar spans the sum of the segments; each segment gets a legend row with its `label` and `text`.
- `tone` sets the color: `good` (accent), `mild` (lighter green), `other` (gray).
- Every segment value must appear in the card's own text, and the title should state the takeaway so the chart can't be misread (e.g. "21 flagged" alone reads like a 70% failure rate).

**Screenshots:** put them in `images/`, about 1200 px wide, compressed (WebP or JPEG, ideally under 150 KB).

## Adding a write-up

Create `writeups/<slug>.html` (the slug matches the project's `writeup` field), then set `writeup` on the project. All styles are already in `styles.css`. Page structure:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PROJECT TITLE · Nicholas York</title>
  <meta name="description" content="ONE-SENTENCE SUMMARY">
  <meta name="color-scheme" content="light dark">
  <link rel="canonical" href="https://yorkcoding.github.io/writeups/SLUG.html">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <script>try { var t = localStorage.getItem("theme"); if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t); } catch (e) {}</script>
  <link rel="stylesheet" href="../styles.css">
  <script src="../main.js" defer></script>
</head>
<body class="page-writeup">
  <main class="writeup">
    <div class="writeup-bar">
      <a class="back" href="../#projects">← Back to projects</a>
      <!-- Copy the <button class="theme-toggle" id="theme-toggle"> element (with both icons) from index.html here. -->
    </div>
    <article>
      <h1>PROJECT TITLE</h1>
      <p class="writeup-meta"><time datetime="2026-12">Dec 2026</time> · TECH, TECH</p>

      <p>Body text in plain paragraphs.</p>

      <h2>Section heading</h2>
      <p>…</p>

      <figure>
        <img src="../images/SLUG-figure.webp" alt="WHAT THE FIGURE SHOWS" width="1200" height="675">
        <figcaption>Caption.</figcaption>
      </figure>

      <pre><code>code block</code></pre>
    </article>
  </main>
</body>
</html>
```

- Available elements: `h1`, `.writeup-meta`, `h2`, `h3`, paragraphs, lists, `blockquote`, `figure` with `img` or inline `svg` plus `figcaption`, `pre><code>` and inline `code`.
- Same honesty rules as the rest of the site: only numbers and claims that Nick confirms.
- Preview the write-up in light and dark mode and at phone width before asking for approval.
