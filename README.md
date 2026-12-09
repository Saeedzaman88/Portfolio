# Saeed Zaman — Portfolio

Single-page portfolio for **Saeed Zaman**, AFC & ITS Engineer. Plain HTML, CSS and vanilla JavaScript — no frameworks, no build step.

## Folder structure

```
portfolio/
├── index.html          # All page content and structure
├── styles.css          # Layout, theme, responsive and print styles
├── script.js           # Nav, smooth scroll, reveal-on-scroll, active links
├── README.md
└── assets/
    ├── profile.jpg     # Optional — hero photo (600×600, square crop)
    └── og-image.png    # Social preview card (1200×630)
Saeed_Zaman_CV.pdf      # Sits next to index.html (linked by the CV buttons)
```

Create the `assets/` folder yourself — it is not required for the site to work, but the social preview and photo need it.

## Asset checklist

| File | Required | Notes |
|---|---|---|
| `Saeed_Zaman_CV.pdf` | Yes | Both "Download CV" buttons point here. Without it the buttons 404. |
| `assets/profile.jpg` | Optional | Replace the monogram block in the hero (marked with a `TODO` comment in `index.html`). |
| `assets/og-image.png` | Recommended | 1200×630. Used by `og:image` and `twitter:image`. |
| Favicon | No | Already embedded as an SVG data URI in `<head>`. |

After deploying, replace the placeholder `url` values (marked `TODO` in `index.html`) with your live address:

- `og:url` meta tag
- JSON-LD `"url"` field

## Deploy to GitHub Pages

1. Create a repository, e.g. `saeedzaman88/portfolio`.
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "Add portfolio site"
   git branch -M main
   git remote add origin https://github.com/saeedzaman88/portfolio.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
5. Choose branch **main** and folder **/ (root)**, then **Save**.
6. Wait 1–2 minutes. The site appears at `https://saeedzaman88.github.io/portfolio/`.
7. Add `Saeed_Zaman_CV.pdf` and `assets/` to the repo root before the final push (GitHub does not upload files from the Pages settings screen).

**Notes**

- GitHub Pages is case-sensitive: `Saeed_Zaman_CV.pdf` must match the `href` exactly.
- If you use a custom domain, add a `CNAME` file containing the domain, and update `og:url` and the JSON-LD `url`.

## Deploy to Netlify

**Option A — drag and drop**

1. Go to <https://app.netlify.com/drop>.
2. Drag this whole folder onto the page.
3. Netlify returns a URL like `saeed-portfolio.netlify.app` — rename it under **Site configuration → Change site name**.

**Option B — connect the Git repo (recommended)**

1. Push the folder to GitHub (steps 1–2 above).
2. In Netlify: **Add new site → Import an existing project → GitHub**, then pick the repo.
3. Build settings:
   - **Build command:** *(leave empty)*
   - **Publish directory:** `.`
4. **Deploy site**.

**Custom domain:** **Domain management → Add a domain**, then follow Netlify's DNS instructions. Update `og:url` and the JSON-LD `url` afterwards.

## Local preview

No server needed — open `index.html` in a browser. For a closer match to production (relative paths behave identically either way):

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Editing content

- **Experience / skills / projects:** edit the text directly in `index.html`. The markup is plain semantic HTML so screen readers and ATS parsers read the same text a human sees.
- **Colours and spacing:** all tokens live in `:root` at the top of `styles.css`.
- **Print / CV-style output:** `Ctrl+P` (or `Cmd+P`) triggers the print stylesheet — nav, footer and buttons are hidden and the page renders black-on-white.

## Accessibility notes

- Skip link, keyboard-operable menu (`Esc` closes it), visible focus rings.
- Decorative SVG icons are `aria-hidden`; no icon carries meaning that isn't also in text.
- Motion is disabled automatically under `prefers-reduced-motion`.
- Colour pairs meet WCAG AA for body text (navy on off-white ≈ 10:1, near-black on amber ≈ 8:1).

## Performance notes

- Zero JavaScript dependencies; one Google Fonts request with `display=swap`.
- No images are required for first paint — the hero uses a gradient and text monogram until you add a photo.
- No build step, so deployment is a straight file copy.
