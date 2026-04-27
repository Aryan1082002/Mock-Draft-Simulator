import { useState, useCallback } from 'react';
import { TEAMS, PLAYERS } from '../data/gameData';

const TOTAL_ROUNDS = 4;
const TOTAL_TEAMS = 7;

function buildPickOrder() {
  // 4 rounds × 7 teams = 28 picks, same order each round (1-7)
  const picks = [];
  for (let round = 1; round <= TOTAL_ROUNDS; round++) {
    for (let slot = 0; slot < TOTAL_TEAMS; slot++) {
      picks.push({ round, teamId: TEAMS[slot].id, pickNumber: (round - 1) * TOTAL_TEAMS + slot + 1 });
    }
  }
  return picks;
}

export function useDraft() {
  const [phase, setPhase] = useState('setup'); // 'setup' | 'drafting' | 'complete'
  const [userTeamId, setUserTeamId] = useState(null);
  const [availablePlayers, setAvailablePlayers] = useState([...PLAYERS]);
  const [draftedPlayers, setDraftedPlayers] = useState([]); // { ...player, draftedBy: teamId, round, pickNumber }
  const [pickOrder] = useState(buildPickOrder);
  const [currentPickIndex, setCurrentPickIndex] = useState(0);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [draftLog, setDraftLog] = useState([]); // recent picks feed
  const [aiError, setAiError] = useState(null);

  const currentPick = pickOrder[currentPickIndex] || null;
  const currentTeam = currentPick ? TEAMS.find((t) => t.id === currentPick.teamId) : null;
  const isUserTurn = currentPick && currentPick.teamId === userTeamId;
  const isDraftComplete = currentPickIndex >= pickOrder.length;

  const startDraft = useCallback((teamId) => {
    setUserTeamId(teamId);
    setPhase('drafting');
  }, []);

  const executePick = useCallback(
    (playerId, reasoning = null) => {
      if (!currentPick) return;

      const player = availablePlayers.find((p) => p.id === playerId);
      if (!player) return;

      const pickedPlayer = {
        ...player,
        draftedBy: currentPick.teamId,
        round: currentPick.round,
        pickNumber: currentPick.pickNumber,
        reasoning,
      };

      setDraftedPlayers((prev) => [...prev, pickedPlayer]);
      setAvailablePlayers((prev) => prev.filter((p) => p.id !== playerId));
      setDraftLog((prev) => [pickedPlayer, ...prev].slice(0, 20));

      const nextIndex = currentPickIndex + 1;
      setCurrentPickIndex(nextIndex);

      if (nextIndex >= pickOrder.length) {
        setPhase('complete');
      }
    },
    [currentPick, availablePlayers, currentPickIndex, pickOrder.length]
  );

  const makeAIPick = useCallback(
    async (team, available, drafted, round) => {
      setIsAIThinking(true);
      setAiError(null);

      try {
        const response = await fetch('/api/ai-pick', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            team,
            availablePlayers: available,
            draftedPlayers: drafted,
            round,
            pick: currentPick?.pickNumber,
          }),
        });

        if (!response.ok) throw new Error('API error');

        const data = await response.json();
        executePick(data.playerId, data.reasoning);
      } catch (err) {
        setAiError('AI pick failed, using fallback');
        // Fallback: pick best available matching a need
        const needsCandidate = available.find((p) =>
          team.needs.some(
            (n) => n === p.position || (n === 'OL' && (p.position === 'OT' || p.position === 'OG'))
          )
        );
        const fallback = needsCandidate || available[0];
        if (fallback) executePick(fallback.id, 'Best available for team needs.');
      } finally {
        setIsAIThinking(false);
      }
    },
    [currentPick, executePick]
  );

  const getTeamRoster = useCallback(
    (teamId) => draftedPlayers.filter((p) => p.draftedBy === teamId),
    [draftedPlayers]
  );

  const resetDraft = useCallback(() => {
    setPhase('setup');
    setUserTeamId(null);
    setAvailablePlayers([...PLAYERS]);
    setDraftedPlayers([]);
    setCurrentPickIndex(0);
    setIsAIThinking(false);
    setDraftLog([]);
    setAiError(null);
  }, []);

  return {
    phase,
    userTeamId,
    availablePlayers,
    draftedPlayers,
    currentPick,
    currentTeam,
    isUserTurn,
    isDraftComplete,
    isAIThinking,
    draftLog,
    aiError,
    pickOrder,
    currentPickIndex,
    startDraft,
    executePick,
    makeAIPick,
    getTeamRoster,
    resetDraft,
    teams: TEAMS,
  };
}
