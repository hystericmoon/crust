# Photo sourcing for templates (owner, 2026-12-10)

Templates are resold, so every bundled photo must be CC0 or public domain.

**Never:** Pexels (API keys paused), Unsplash / Unsplash+ (no templates for
resale), Pixabay (no standalone redistribution), or scraping stock-photo
pages behind Cloudflare. **Skip** any photo with a recognisable face, a brand
logo or a trademark (check the preview by eye). No hotlinking: files live in
`scripts/starter-templates/photos/<template>/`, and each one gets a row in
`ASSET_LICENSES.md`.

## Sources (keyless APIs)

1. **Openverse** (first choice): `license=cc0,pdm`; add `--wordpress` for the
   WordPress Photo Directory (all CC0, no faces). 20 requests/min and **200 a day**
   for the whole session, so search carefully. Flickr-hosted files may refuse
   downloads (429/403) from this network: pick another.
2. **Wikimedia Commons**: licence must be exactly `CC0` or `Public domain`. Often 429 here; the tool retries.
3. **NASA Image Library**: only items with no `copyright` field.
4. **Art Institute of Chicago**: `is_public_domain` only; good for textures and paper.

## Tool

    python3 -I scripts/photos/source.py search <openverse|wikimedia|nasa|aic> "<query>" [--wordpress] [-n 10]
    python3 -I scripts/photos/source.py get <api> <id> scripts/starter-templates/photos/<template>/<name>.jpg \
      --template <template> --slot "<where it's used>" [--ratio 3:2] [--max 1920]

`get` re-checks the licence with the API, refuses anything else, crops, fits
within 1920 px, strips metadata and appends the ledger row.

Photos that came before these rules are listed in
`scripts/starter-templates/photos/CREDITS.md`.
