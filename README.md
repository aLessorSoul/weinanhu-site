# weinanhu-site

Personal academic website and bilingual fiction reader. The source branch contains the renderer and reader code. The published edition lives on the public `gh-pages` branch. Original manuscripts and photos stay outside Git.

## Public build

Run from the repository root with Node.js 22 or later. No npm dependencies are required.

```bash
node --test _build-pages.test.mjs
node _build-pages.mjs
```

This builds the academic pages alone. To reproduce the complete site, check out `gh-pages` separately and pass its `writings` directory as the second argument. Use a fresh output directory.

```bash
PUBLISHED_READER=../published/writings node --test _build-pages.test.mjs
node _build-pages.mjs _site ../published/writings
```

The renderer checks the edition digest before copying the catalog, per-language JSON and WebP files. The sitemap includes only academic pages. Web access policies cannot prevent downloading the published files from Git.

## Private preview

On the archive host, use a separate temporary directory. This step requires FFmpeg, the local preview scripts and private collections. The preview server loads a snapshot of the exported files at startup.

```bash
preview=$(mktemp -d /tmp/weinan-preview.XXXXXXXX)
node _preview-writings.mjs "$preview/public"
node writings/preview-server.mjs "$preview/public" 127.0.0.1 8789
```

Keep the preview directory private. Only approved web exports belong in a release.

## Deploy

Pushing to `main` triggers `.github/workflows/publish.yml`, which retrieves the published reader data, verifies the pinned edition and publishes a fresh build to `gh-pages`. Cloudflare Pages serves that branch and applies the response policies in `_headers`. When replacing the edition, verify the new web export locally, update the digest and tests together, deploy the reviewed build to `gh-pages` first and then push the matching source changes to `main`.

## Structure

```
_build-pages.mjs        # page templates, redirects and search
index.qmd               # home
research/_projects.qmd  # project titles, authors, abstracts and notes
cv/index.qmd            # printable CV
assets/                 # avatar and favicon
styles.css              # professional pages and print layout
writings/               # shared masthead and bilingual reader
.github/workflows/      # CI render + deploy
```
