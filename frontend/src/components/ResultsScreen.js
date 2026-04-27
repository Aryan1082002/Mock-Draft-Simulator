import React, { useState } from 'react';
import { TEAMS, POSITION_COLORS } from '../data/gameData';

function gradeClass(grade) {
  if (grade >= 9.0) return 'grade-elite';
  if (grade >= 8.0) return 'grade-great';
  if (grade >= 7.0) return 'grade-good';
  return 'grade-avg';
}

export default function ResultsScreen({ draft, onReset }) {
  const [activeTeam, setActiveTeam] = useState(draft.userTeamId);

  const activeTeamData = TEAMS.find((t) => t.id === activeTeam);
  const activeRoster = draft.getTeamRoster(activeTeam);

  // Calculate team draft grade
  function getTeamGrade(teamId) {
    const roster = draft.getTeamRoster(teamId);
    const team = TEAMS.find((t) => t.id === teamId);
    if (roster.length === 0) return { letter: 'N/A', score: 0 };

    const avgGrade = roster.reduce((sum, p) => sum + p.grade, 0) / roster.length;
    const needsFilled = team.needs.filter((n) =>
      roster.some(
        (p) => p.position === n || (n === 'OL' && (p.position === 'OT' || p.position === 'OG'))
      )
    ).length;
    const needsScore = (needsFilled / team.needs.length) * 1.5;
    const total = avgGrade + needsScore;

    let letter;
    if (total >= 9.5) letter = 'A+';
    else if (total >= 9.0) letter = 'A';
    else if (total >= 8.5) letter = 'A-';
    else if (total >= 8.0) letter = 'B+';
    else if (total >= 7.5) letter = 'B';
    else if (total >= 7.0) letter = 'B-';
    else if (total >= 6.5) letter = 'C+';
    else letter = 'C';

    return { letter, score: total.toFixed(1), needsFilled };
  }

  const remainingPlayers = draft.availablePlayers;

  return (
    <div className="results-screen">
      <div className="results-header">
        <div className="results-badge">DRAFT COMPLETE</div>
        <h1 className="results-title">2026 NFL Mock Draft Results</h1>
        <p className="results-subtitle">
          28 picks made · 2 prospects remaining on the board
        </p>
        <button className="reset-btn" onClick={onReset}>
          Start New Draft ↺
        </button>
      </div>

      {/* Grades row */}
      <div className="grades-row">
        {TEAMS.map((team) => {
          const grade = getTeamGrade(team.id);
          const isUser = team.id === draft.userTeamId;
          return (
            <button
              key={team.id}
              className={`grade-card ${activeTeam === team.id ? 'active' : ''} ${isUser ? 'user' : ''}`}
              onClick={() => setActiveTeam(team.id)}
            >
              <div className="grade-card-abbr">{team.abbr}</div>
              <div className={`grade-card-letter ${gradeClass(parseFloat(grade.score))}`}>
                {grade.letter}
              </div>
              <div className="grade-card-needs">
                {grade.needsFilled}/{team.needs.length} needs
              </div>
              {isUser && <div className="grade-you">YOU</div>}
            </button>
          );
        })}
      </div>

      {/* Team detail */}
      <div className="results-detail">
        <div className="results-team-header">
          <h2>{activeTeamData?.name}</h2>
          {activeTeam === draft.userTeamId && <span className="your-picks-badge">YOUR PICKS</span>}
          <div className="results-team-grade">
            Draft Grade: <strong>{getTeamGrade(activeTeam).letter}</strong>
          </div>
        </div>

        <div className="results-picks-grid">
          {activeRoster.map((pick) => (
            <div key={pick.id} className="results-pick-card">
              <div className="rpc-round">Round {pick.round} · #{pick.pickNumber} overall</div>
              <div className="rpc-main">
                <div
                  className="rpc-pos"
                  style={{ backgroundColor: POSITION_COLORS[pick.position] }}
                >
                  {pick.position}
                </div>
                <div className="rpc-info">
                  <div className="rpc-name">{pick.name}</div>
                  <div className="rpc-school">{pick.school}</div>
                </div>
                <div className={`rpc-grade ${gradeClass(pick.grade)}`}>
                  {pick.grade.toFixed(1)}
                </div>
              </div>
              {pick.reasoning && (
                <div className="rpc-reasoning">💭 {pick.reasoning}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Undrafted */}
      <div className="undrafted-section">
        <h3>Undrafted Prospects ({remainingPlayers.length})</h3>
        <div className="undrafted-list">
          {remainingPlayers.map((p) => (
            <div key={p.id} className="undrafted-player">
              <span className="undrafted-rank">#{p.rank}</span>
              <span
                className="undrafted-pos"
                style={{ backgroundColor: POSITION_COLORS[p.position] }}
              >
                {p.position}
              </span>
              <span className="undrafted-name">{p.name}</span>
              <span className="undrafted-school">{p.school}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
