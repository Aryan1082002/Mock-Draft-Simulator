import React, { useEffect, useRef } from 'react';
import { useDraft } from './hooks/useDraft';
import SetupScreen from './components/SetupScreen';
import DraftRoom from './components/DraftRoom';
import ResultsScreen from './components/ResultsScreen';
import './App.css';

function App() {
  const draft = useDraft();
  const prevPickIndexRef = useRef(draft.currentPickIndex);
  const aiPickTriggeredRef = useRef(false);

  // Auto-trigger AI picks
  useEffect(() => {
    if (draft.phase !== 'drafting') return;
    if (draft.isDraftComplete) return;
    if (draft.isUserTurn) return;
    if (draft.isAIThinking) return;

    // Prevent double-triggering for same pick
    if (aiPickTriggeredRef.current === draft.currentPickIndex) return;
    aiPickTriggeredRef.current = draft.currentPickIndex;

    const delay = 800 + Math.random() * 1200; // 0.8-2s delay for realism
    const timer = setTimeout(() => {
      draft.makeAIPick(
        draft.currentTeam,
        draft.availablePlayers,
        draft.draftedPlayers,
        draft.currentPick?.round
      );
    }, delay);

    return () => clearTimeout(timer);
  }, [draft]);

  // Reset trigger ref when pick changes
  useEffect(() => {
    if (draft.currentPickIndex !== prevPickIndexRef.current) {
      prevPickIndexRef.current = draft.currentPickIndex;
    }
  }, [draft.currentPickIndex]);

  return (
    <div className="app">
      {draft.phase === 'setup' && <SetupScreen onStart={draft.startDraft} teams={draft.teams} />}
      {draft.phase === 'drafting' && <DraftRoom draft={draft} />}
      {draft.phase === 'complete' && <ResultsScreen draft={draft} onReset={draft.resetDraft} />}
    </div>
  );
}

export default App;
