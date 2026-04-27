# NFL Mock Draft Simulator 2026

An AI-powered NFL Mock Draft Simulator built for the EssentiallySports take-home assignment.

**Loom Walkthrough:** [ADD YOUR LOOM LINK HERE]

---

## What It Does

- 4 rounds, 7 teams, 28 total picks from 30 prospects (EssentiallySports Big Board)
- You pick one team; Claude (via Anthropic API) controls the other 6
- AI picks are made within 1–2 seconds with real reasoning from Claude Sonnet
- Same pick order every round (1–7), just like the real NFL Draft
- Big Board with position filters, draft log, team rosters, and a live "on the clock" indicator
- Results screen with draft grades and reasoning for every AI pick

---

## Tech Stack

- **Frontend:** React (Create React App)
- **Backend:** Node.js + Express
- **AI:** Anthropic Claude Sonnet (`claude-sonnet-4-20250514`)
- **Styling:** Custom CSS with Google Fonts (Bebas Neue + Inter + JetBrains Mono)

---

## Setup Instructions

### Prerequisites

- Node.js v18+ and npm
- An Anthropic API key ([get one here](https://console.anthropic.com))

---

### 1. Clone / unzip the project

```bash
cd nfl-draft-simulator
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
```

Start the backend:

```bash
npm run dev
# or: npm start
```

The backend runs on **http://localhost:3001**

---

### 3. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

The frontend runs on **http://localhost:3000** and proxies API calls to `:3001`.

---

### 4. Play

1. Open http://localhost:3000
2. Select your team
3. Click "Draft" to begin
4. When it's your turn (YOU'RE ON THE CLOCK), click a player to draft them
5. Watch AI teams pick in ~1–2 seconds
6. After all 28 picks, see the results with draft grades

---

## Architecture

```
nfl-draft-simulator/
├── backend/
│   ├── src/index.js        # Express server + Anthropic API integration
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.js           # Root: phase router + AI auto-trigger
    │   ├── App.css          # All styles (dark NFL theme)
    │   ├── hooks/
    │   │   └── useDraft.js  # Core game state (single source of truth)
    │   ├── data/
    │   │   └── gameData.js  # Teams, players, position colors
    │   └── components/
    │       ├── SetupScreen.js   # Team selection
    │       ├── DraftRoom.js     # Main draft UI
    │       ├── PickStatus.js    # "On the clock" / "AI thinking" banner
    │       ├── PlayerCard.js    # Single player row
    │       ├── DraftLog.js      # Live feed of picks
    │       ├── TeamRoster.js    # User's roster panel
    │       └── ResultsScreen.js # Final grades + full results
    └── public/index.html
```

### State Management

All draft state lives in `useDraft.js` — a single custom hook. No Redux or external store. The hook owns: available players, drafted players, pick order, current pick index, AI thinking state, and draft log. `App.js` reads `isUserTurn` and auto-triggers `makeAIPick()` via `useEffect` when it's an AI's turn.

### AI Integration

Each AI pick is a POST to `/api/ai-pick`. The backend builds a focused prompt with:
- The team's needs and context
- Players the team has already drafted (to avoid redundancy)
- Top 8 candidates (need-matches first, or best available)
- Current round context (early rounds weight talent; late rounds weight needs)

Claude responds with `{ playerId, reasoning }`. The reasoning is stored and shown throughout the UI. If the API fails, a local fallback picks the best need-matching player.

### AI Orchestration (no slowdown)

AI picks are triggered sequentially — each pick starts only after the previous one completes. The `useEffect` in App.js watches `currentPickIndex` and fires only once per pick via a ref guard (`aiPickTriggeredRef`). This prevents double-calls without any global queue complexity.

### Error Handling

- All Anthropic calls are wrapped in try/catch
- Fallback logic picks best available need-matching player if API fails
- User sees a non-blocking error indicator in the status bar

---

## What I'd Improve With More Time

1. **Streaming picks** — stream AI reasoning token-by-token for a more dramatic reveal
2. **Trade logic** — teams could trade picks, making AI decisions more complex
3. **More rounds** — extend to all 7 real draft rounds with deeper prospect pool
4. **Team grades explanation** — expand on why each team got their grade
5. **Mobile layout** — responsive breakpoints for the draft room
6. **Animations** — player cards could animate off the board when drafted
7. **Player profiles** — click a player to see detailed scouting report (AI-generated)
8. **History/replay** — step through the draft round by round after it's done

---

## Cost Estimate

- 24 AI picks × ~800 tokens each (prompt + response) ≈ ~19,200 tokens
- Claude Sonnet pricing: ~$0.003 per 1K input tokens, ~$0.015 per 1K output tokens
- Estimated cost per full draft: **~$0.08–0.15**
- Well under the $2 budget

---

## Assignment Checklist

- ✅ React frontend
- ✅ Express backend (no client-side API key exposure)
- ✅ Anthropic LLM integration
- ✅ 4 rounds, 7 teams, 28 picks
- ✅ 30 prospects from EssentiallySports Big Board (Tony Pauline)
- ✅ Team needs from assignment doc
- ✅ Same pick order every round (1–7)
- ✅ User picks team, AI controls the rest
- ✅ AI picks within a few seconds
- ✅ README with setup instructions
- ⬜ Loom walkthrough (record and add link above)
