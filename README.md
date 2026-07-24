# Digimon: Digital Card Battle — card database

A static site cataloguing all **301 cards** from *Digimon: Digital Card Battle*
(PlayStation, Bandai 2000). Art, stats, attacks and effects were extracted
directly from the game's internal card database (the `B.DRV` container inside the
disc image), not transcribed by hand.

## Features

- **Search** by card or attack name
- **Filters** by type (Digimon / Option / Digivolve), level and specialty
- **Large card view** — click any card for a full-screen modal with art, stats,
  attacks and effect text, keyboard-navigable (← →, Esc)
- **Deck builder** — assemble a 30-card deck (max 3 copies per card), see the
  specialty distribution, and copy/share it via a link. Persists in localStorage.

## Tech

Astro static build. Zero client framework — vanilla JS for search, modal and deck
builder. Served in production by `serve.mjs`, a dependency-free static server that
binds `$PORT`.

## Develop

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # -> dist/
node serve.mjs     # serve the build (PORT env, default 3000)
```

## Deploy (deploycloud)

Dockerfile + `Procfile` (`web: node serve.mjs`) + `deploycloud.toml` are included,
so the platform builds the static site and serves it health-checked on its own
subdomain.

---

Data & images © Bandai. Unofficial fan/archival project.
