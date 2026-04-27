import React from 'react';
import { TEAMS } from '../data/gameData';

export default function PickStatus({ draft, userTeam }) {
  const { currentPick, currentTeam, isUserTurn, isAIThinking, aiError } = draft;

  if (!currentPick) return null;

  if (isUserTurn) {
    return (
      <div className="pick-status user-turn">
        <div className="status-pulse" />
        <div className="status-content">
          <div className="status-label">YOU'RE ON THE CLOCK</div>
          <div className="status-main">
            Round {currentPick.round} · Pick #{currentPick.pickNumber} · {userTeam?.name}
          </div>
          <div className="status-sub">Select a player from the Big Board below</div>
        </div>
        <div className="status-needs">
          <span className="status-needs-label">NEEDS:</span>
          {userTeam?.needs.map((n) => (
            <span key={n} className="status-need-tag">{n}</span>
          ))}
        </div>
      </div>
    );
  }

  if (isAIThinking) {
    return (
      <div className="pick-status ai-thinking">
        <div className="thinking-dots">
          <span /><span /><span />
        </div>
        <div className="status-content">
          <div className="status-label">AI IS DECIDING</div>
          <div className="status-main">
            {currentTeam?.name} · Round {currentPick.round} · Pick #{currentPick.pickNumber}
          </div>
          <div className="status-sub">Evaluating prospects...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="pick-status ai-turn">
      <div className="status-content">
        <div className="status-label">UP NEXT</div>
        <div className="status-main">
          {currentTeam?.name} · Round {currentPick.round} · Pick #{currentPick.pickNumber}
        </div>
        {aiError && <div className="status-error">{aiError}</div>}
      </div>
    </div>
  );
}
