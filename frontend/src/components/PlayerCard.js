import React from 'react';
import { POSITION_COLORS } from '../data/gameData';

function needsMatchPosition(needs, position) {
  if (needs.includes(position)) return true;
  if (needs.includes('OL') && (position === 'OT' || position === 'OG')) return true;
  return false;
}

export default function PlayerCard({ player, isUserTurn, teamNeeds, onClick }) {
  const isNeed = needsMatchPosition(teamNeeds, player.position);
  const posColor = POSITION_COLORS[player.position] || '#666';

  return (
    <div
      className={`player-card ${isUserTurn ? 'selectable' : ''} ${isNeed ? 'is-need' : ''}`}
      onClick={isUserTurn ? onClick : undefined}
      role={isUserTurn ? 'button' : undefined}
      tabIndex={isUserTurn ? 0 : undefined}
      onKeyDown={isUserTurn ? (e) => e.key === 'Enter' && onClick() : undefined}
    >
      <div className="player-rank">#{player.rank}</div>
      <div
        className="player-pos-badge"
        style={{ backgroundColor: posColor }}
      >
        {player.position}
      </div>
      <div className="player-info">
        <div className="player-name">{player.name}</div>
        <div className="player-school">{player.school}</div>
      </div>
      <div className="player-grade">
        <div className="player-grade-value">{player.grade.toFixed(1)}</div>
        <div className="player-grade-label">GRADE</div>
      </div>
      {isNeed && (
        <div className="player-need-indicator" title="Matches your team's needs">
          ★ NEED
        </div>
      )}
      {isUserTurn && (
        <div className="player-select-arrow">→</div>
      )}
    </div>
  );
}
