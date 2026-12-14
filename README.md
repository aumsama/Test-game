# AUM2

Economic Food Business Simulation (Thai, mobile portrait).

- **Specifications and project records:** [`docs/`](docs/) — start with [docs/AUM2_NEXT_CHAT_HANDOFF.md](docs/AUM2_NEXT_CHAT_HANDOFF.md). Rules for agents: [docs/05_CURSOR_AGENT_RULES.md](docs/05_CURSOR_AGENT_RULES.md).
- **Game code:** `src/` (content, engine, state, UI, config), tests in `tests/`, images and fonts in `assets/`, game data in `data/`.
- **Collaboration notes:** [`collab/`](collab/).

## Run the game

Requires Node.js 22+.

```bash
npm install
npm run dev        # play in the browser
npm test           # tests
npm run typecheck
npm run build      # playable game in dist/ (no spec files included)
```

Full setup guide (Thai): [docs/README_AUM2_LOCAL_SETUP.md](docs/README_AUM2_LOCAL_SETUP.md).
