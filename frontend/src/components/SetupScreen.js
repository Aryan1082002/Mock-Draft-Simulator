import React, { useState } from 'react';
import { TEAMS } from '../data/gameData';

export default function SetupScreen({ onStart }) {
  const [selected, setSelected] = useState(null);
  const [hovering, setHovering] = useState(null);

  return (
    <div className="setup-screen">
      <div className="setup-header">
        <div className="setup-badge">2026 NFL DRAFT</div>
        <h1 className="setup-title">
          Mock Draft
          <span className="setup-title-accent"> Simulator</span>
        </h1>
        <p className="setup-subtitle">
          Choose your team. 4 rounds. 7 teams. 30 prospects. You vs. 6 AI GMs.
        </p>
      </div>

      <div className="team-grid">
        {TEAMS.map((team, i) => (
          <button
            key={team.id}
            className={`team-card ${selected === team.id ? 'selected' : ''} ${hovering === team.id ? 'hovering' : ''}`}
            onClick={() => setSelected(selected === team.id ? null : team.id)}
            onMouseEnter={() => setHovering(team.id)}
            onMouseLeave={() => setHovering(null)}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="team-card-pick">PICK #{i + 1}</div>
            <div className="team-card-abbr">{team.abbr}</div>
            <div className="team-card-name">{team.name}</div>
            <div className="team-card-needs">
              {team.needs.map((need) => (
                <span key={need} className="need-tag">{need}</span>
              ))}
            </div>
            <p className="team-card-context">{team.context}</p>
            {selected === team.id && (
              <div className="team-card-selected-indicator">✓ YOUR TEAM</div>
            )}
          </button>
        ))}
      </div>

      <div className="setup-footer">
        <button
          className={`start-btn ${selected ? 'active' : 'disabled'}`}
          onClick={() => selected && onStart(selected)}
          disabled={!selected}
        >
          {selected
            ? `Draft as ${TEAMS.find((t) => t.id === selected)?.name} →`
            : 'Select a team to begin'}
        </button>
        <p className="setup-rules">
          4 rounds · 7 teams · 28 total picks · 30 prospects · Same pick order every round
        </p>
      </div>
    </div>
  );
}
