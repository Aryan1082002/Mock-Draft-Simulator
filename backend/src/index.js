require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
app.use(cors());
app.use(express.json());

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Teams data
const TEAMS = [
  {
    id: 1,
    name: 'Las Vegas Raiders',
    abbr: 'LV',
    needs: ['QB', 'CB', 'OL'],
    context: 'No long-term QB after Geno Smith trade failed. Secondary leaks. O-line needs rebuilding.',
  },
  {
    id: 2,
    name: 'New York Jets',
    abbr: 'NYJ',
    needs: ['OL', 'WR', 'QB'],
    context: 'Full roster reset after trade deadline teardown. O-line is the foundation to rebuild.',
  },
  {
    id: 3,
    name: 'Arizona Cardinals',
    abbr: 'ARI',
    needs: ['QB', 'OL', 'WR'],
    context: "Kyler Murray's future uncertain after 3-14 season. Offense needs major upgrades.",
  },
  {
    id: 4,
    name: 'Tennessee Titans',
    abbr: 'TEN',
    needs: ['OL', 'WR', 'EDGE'],
    context: 'Must protect and support 2025 #1 pick Cam Ward. Need weapons and pass rush.',
  },
  {
    id: 5,
    name: 'New York Giants',
    abbr: 'NYG',
    needs: ['WR', 'EDGE', 'OL'],
    context: 'Need playmakers around QB Jaxon Dart. Pass rush was inconsistent.',
  },
  {
    id: 6,
    name: 'Cleveland Browns',
    abbr: 'CLE',
    needs: ['EDGE', 'WR', 'CB'],
    context: 'Fewest receiving yards in the NFL in 2025. Need pass rush help.',
  },
  {
    id: 7,
    name: 'Washington Commanders',
    abbr: 'WAS',
    needs: ['EDGE', 'CB', 'LB'],
    context: 'Oldest roster in NFL. Defense needs youth and speed everywhere.',
  },
];

// Top 30 prospects from EssentiallySports Big Board (Tony Pauline)
const PLAYERS = [
  { id: 1, rank: 1, name: 'Cam Ward', position: 'QB', school: 'Miami', grade: 9.2 },
  { id: 2, rank: 2, name: 'Abdul Carter', position: 'EDGE', school: 'Penn State', grade: 9.1 },
  { id: 3, rank: 3, name: 'Travis Hunter', position: 'CB', school: 'Colorado', grade: 9.0 },
  { id: 4, rank: 4, name: 'Will Campbell', position: 'OT', school: 'LSU', grade: 8.9 },
  { id: 5, rank: 5, name: 'Ashton Jeanty', position: 'RB', school: 'Boise State', grade: 8.8 },
  { id: 6, rank: 6, name: 'Mason Graham', position: 'DT', school: 'Michigan', grade: 8.7 },
  { id: 7, rank: 7, name: 'Jalon Walker', position: 'LB', school: 'Georgia', grade: 8.6 },
  { id: 8, rank: 8, name: 'Tetairoa McMillan', position: 'WR', school: 'Arizona', grade: 8.5 },
  { id: 9, rank: 9, name: 'Kelvin Banks Jr.', position: 'OT', school: 'Texas', grade: 8.4 },
  { id: 10, rank: 10, name: 'Malaki Starks', position: 'S', school: 'Georgia', grade: 8.3 },
  { id: 11, rank: 11, name: 'Luther Burden III', position: 'WR', school: 'Missouri', grade: 8.2 },
  { id: 12, rank: 12, name: 'Shedeur Sanders', position: 'QB', school: 'Colorado', grade: 8.1 },
  { id: 13, rank: 13, name: 'Demetrius Knight Jr.', position: 'LB', school: 'South Carolina', grade: 8.0 },
  { id: 14, rank: 14, name: 'Mykel Williams', position: 'EDGE', school: 'Georgia', grade: 7.9 },
  { id: 15, rank: 15, name: 'Nic Scourton', position: 'EDGE', school: 'Texas A&M', grade: 7.8 },
  { id: 16, rank: 16, name: 'Tyler Warren', position: 'TE', school: 'Penn State', grade: 7.7 },
  { id: 17, rank: 17, name: 'Donovan Ezeiruaku', position: 'EDGE', school: 'Boston College', grade: 7.6 },
  { id: 18, rank: 18, name: 'Jihaad Campbell', position: 'LB', school: 'Alabama', grade: 7.5 },
  { id: 19, rank: 19, name: 'Jaylen Pickett', position: 'CB', school: 'Penn State', grade: 7.4 },
  { id: 20, rank: 20, name: 'Kenneth Grant', position: 'DT', school: 'Michigan', grade: 7.3 },
  { id: 21, rank: 21, name: 'Nick Emmanwori', position: 'S', school: 'South Carolina', grade: 7.2 },
  { id: 22, rank: 22, name: 'Emeka Egbuka', position: 'WR', school: 'Ohio State', grade: 7.1 },
  { id: 23, rank: 23, name: 'Aireontae Ersery', position: 'OT', school: 'Minnesota', grade: 7.0 },
  { id: 24, rank: 24, name: 'James Pearce Jr.', position: 'EDGE', school: 'Tennessee', grade: 6.9 },
  { id: 25, rank: 25, name: 'Matthew Golden', position: 'WR', school: 'Texas', grade: 6.8 },
  { id: 26, rank: 26, name: 'Omarion Hampton', position: 'RB', school: 'North Carolina', grade: 6.7 },
  { id: 27, rank: 27, name: 'Derrick Harmon', position: 'DT', school: 'Oregon', grade: 6.6 },
  { id: 28, rank: 28, name: 'Grey Zabel', position: 'OG', school: 'North Dakota State', grade: 6.5 },
  { id: 29, rank: 29, name: 'Josh Simmons', position: 'OT', school: 'Ohio State', grade: 6.4 },
  { id: 30, rank: 30, name: 'Shemar Stewart', position: 'EDGE', school: 'Texas A&M', grade: 6.3 },
];

// Normalize OL needs to match specific positions
function needsMatchPosition(needs, position) {
  if (needs.includes(position)) return true;
  // OL covers OT and OG
  if (needs.includes('OL') && (position === 'OT' || position === 'OG')) return true;
  return false;
}

// AI pick endpoint
app.post('/api/ai-pick', async (req, res) => {
  const { team, availablePlayers, draftedPlayers, round, pick } = req.body;

  if (!team || !availablePlayers || availablePlayers.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Build context about what each team has already drafted
  const teamDraftedPlayers = draftedPlayers.filter((p) => p.draftedBy === team.id);

  // Pre-filter candidates: prioritize needs, fallback to best available
  const needCandidates = availablePlayers.filter((p) => needsMatchPosition(team.needs, p.position));
  const candidates = needCandidates.length > 0 ? needCandidates.slice(0, 8) : availablePlayers.slice(0, 5);

  const prompt = `You are an NFL general manager making a draft pick for the ${team.name}.

TEAM NEEDS: ${team.needs.join(', ')}
TEAM CONTEXT: ${team.context}

PLAYERS ALREADY DRAFTED BY YOUR TEAM:
${teamDraftedPlayers.length === 0 ? 'None yet' : teamDraftedPlayers.map((p) => `- ${p.name} (${p.position}, Rank #${p.rank})`).join('\n')}

AVAILABLE CANDIDATES (sorted by rank):
${candidates.map((p) => `- ID:${p.id} | Rank #${p.rank} | ${p.name} | ${p.position} | ${p.school} | Grade: ${p.grade}`).join('\n')}

Current Round: ${round} of 4

INSTRUCTIONS:
- Balance best available talent vs team needs
- In early rounds (1-2), talent matters more; in later rounds (3-4), fill remaining needs
- Don't draft a position you've already filled unless all needs are met
- Respond with ONLY a JSON object in this exact format, nothing else:
{"playerId": <number>, "reasoning": "<one sentence explanation>"}`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content[0].text.trim();

    // Parse JSON response
    let parsed;
    try {
      // Strip any markdown fences just in case
      const clean = responseText.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(clean);
    } catch {
      // Fallback: just pick best available candidate matching a need, or top player
      const fallback = candidates[0] || availablePlayers[0];
      parsed = { playerId: fallback.id, reasoning: 'Best available player for team needs.' };
    }

    // Validate playerId exists in available players
    const selectedPlayer = availablePlayers.find((p) => p.id === parsed.playerId);
    if (!selectedPlayer) {
      const fallback = candidates[0] || availablePlayers[0];
      parsed = { playerId: fallback.id, reasoning: 'Best available player for team needs.' };
    }

    res.json({ playerId: parsed.playerId, reasoning: parsed.reasoning });
  } catch (error) {
    console.error('Anthropic API error:', error.message);
    // Graceful fallback — pick best available matching a need
    const fallback =
      availablePlayers.find((p) => needsMatchPosition(team.needs, p.position)) || availablePlayers[0];
    res.json({
      playerId: fallback.id,
      reasoning: 'Selected based on team needs (AI fallback).',
    });
  }
});

// Get initial game data
app.get('/api/game-data', (req, res) => {
  res.json({ teams: TEAMS, players: PLAYERS });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`NFL Draft Simulator backend running on port ${PORT}`);
});
