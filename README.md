# weinanhu-site

Personal academic website. The public site and the private preview use the same HTML fragments and Node renderer. Only the private preview includes the bilingual reader and its search entries.

## Public build

Run from the repository root with Node.js 22 or later. No npm dependencies are required.

```bash
node --test _build-pages.test.mjs
node _build-pages.mjs
```

The default output is `_site/`. Pass a fresh output directory to avoid mixing in files from previous builds. Serve that directory at the root of a web server. The optional Quarto post-render hook uses the same renderer.

## Private preview

On the archive host, use a separate temporary directory. This step requires FFmpeg, the local preview scripts, reader assets and the private writing and photo collections. They are excluded from the public repository.

```bash
preview=$(mktemp -d /tmp/weinan-preview.XXXXXXXX)
node _preview-writings.mjs "$preview/public"
```

Keep the preview directory private. The public build only uses the professional pages and their assets.

## Deploy

Pushing to `main` triggers `.github/workflows/publish.yml`, which tests the site and publishes a fresh build directory to the `gh-pages` branch. Cloudflare Pages serves that branch and applies the response policies in `_headers`.

## Structure

```
_build-pages.mjs        # page templates, redirects and search
index.qmd               # home
research/_projects.qmd  # project titles, authors, abstracts and notes
cv/index.qmd            # printable CV
assets/                 # avatar and favicon
styles.css              # professional pages and print layout
writings/               # shared masthead and private reader
.github/workflows/      # CI render + deploy
```
