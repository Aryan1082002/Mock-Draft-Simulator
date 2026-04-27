import React from 'react';
import { POSITION_COLORS } from '../data/gameData';

export default function TeamRoster({ roster, team, currentRound }) {
  const totalRounds = 4;

  return (
    <div className="team-roster">
      <div className="roster-header">
        <h3>{team?.name}</h3>
        <div className="roster-needs">
          <span className="roster-needs-label">Needs:</span>
          {team?.needs.map((n) => (
            <span key={n} className="need-tag">{n}</span>
          ))}
        </div>
        <p className="roster-context">{team?.context}</p>
      </div>

      <div className="roster-picks">
        {Array.from({ length: totalRounds }).map((_, i) => {
          const round = i + 1;
          const pick = roster.find((p) => p.round === round);

          return (
            <div key={round} className={`roster-slot ${pick ? 'filled' : 'empty'}`}>
              <div className="roster-slot-round">ROUND {round}</div>
              {pick ? (
                <div className="roster-pick-card">
                  <div
                    className="roster-pick-pos"
                    style={{ backgroundColor: POSITION_COLORS[pick.position] }}
                  >
                    {pick.position}
                  </div>
                  <div className="roster-pick-info">
                    <div className="roster-pick-name">{pick.name}</div>
                    <div className="roster-pick-school">{pick.school} · Grade {pick.grade.toFixed(1)}</div>
                    {pick.reasoning && (
                      <div className="roster-pick-reason">"{pick.reasoning}"</div>
                    )}
                  </div>
                  <div className="roster-pick-grade">{pick.grade.toFixed(1)}</div>
                </div>
              ) : (
                <div className="roster-empty-slot">
                  {round <= currentRound ? 'Pending your pick...' : 'Future round'}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
