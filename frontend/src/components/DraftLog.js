import React from 'react';
import { POSITION_COLORS } from '../data/gameData';

export default function DraftLog({ log, teams }) {
  if (log.length === 0) {
    return (
      <div className="draft-log empty-state">
        Draft picks will appear here...
      </div>
    );
  }

  return (
    <div className="draft-log">
      {log.map((pick, i) => {
        const team = teams.find((t) => t.id === pick.draftedBy);
        const posColor = POSITION_COLORS[pick.position] || '#666';

        return (
          <div key={`${pick.id}-${pick.pickNumber}`} className={`log-entry ${i === 0 ? 'latest' : ''}`}>
            <div className="log-pick-num">#{pick.pickNumber}</div>
            <div className="log-content">
              <div className="log-top">
                <span className="log-team">{team?.abbr}</span>
                <span className="log-arrow">→</span>
                <span
                  className="log-pos"
                  style={{ backgroundColor: posColor }}
                >
                  {pick.position}
                </span>
                <span className="log-name">{pick.name}</span>
              </div>
              <div className="log-bottom">
                <span className="log-round">R{pick.round}</span>
                <span className="log-school">{pick.school}</span>
                {pick.reasoning && (
                  <span className="log-reason">"{pick.reasoning}"</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
