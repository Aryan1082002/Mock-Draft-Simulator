import React, { useState, useEffect, useRef } from 'react';
import { TEAMS, POSITION_COLORS } from '../data/gameData';
import PlayerCard from './PlayerCard';
import DraftLog from './DraftLog';
import TeamRoster from './TeamRoster';
import PickStatus from './PickStatus';

export default function DraftRoom({ draft }) {
  const [activeTab, setActiveTab] = useState('board'); // 'board' | 'roster' | 'log'
  const [filterPos, setFilterPos] = useState('ALL');
  const userTeam = TEAMS.find((t) => t.id === draft.userTeamId);
  const userRoster = draft.getTeamRoster(draft.userTeamId);

  const positions = ['ALL', 'QB', 'WR', 'OT', 'OG', 'EDGE', 'CB', 'DT', 'S', 'LB', 'TE', 'RB'];

  const filteredPlayers =
    filterPos === 'ALL'
      ? draft.availablePlayers
      : draft.availablePlayers.filter((p) => p.position === filterPos);

  const progress = (draft.currentPickIndex / 28) * 100;

  return (
    <div className="draft-room">
      {/* Header */}
      <header className="draft-header">
        <div className="draft-header-left">
          <div className="draft-logo">NFL DRAFT <span>2026</span></div>
          <div className="draft-progress-wrap">
            <div className="draft-progress-bar">
              <div className="draft-progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="draft-progress-label">
              Pick {draft.currentPickIndex} / 28
            </span>
          </div>
        </div>
        <div className="draft-header-right">
          <div className="your-team-badge">
            <span className="your-team-label">YOUR TEAM</span>
            <span className="your-team-name">{userTeam?.abbr}</span>
          </div>
          <div className="round-indicator">
            RD <span>{draft.currentPick?.round ?? 4}</span>
          </div>
        </div>
      </header>

      {/* Pick status banner */}
      <PickStatus
        draft={draft}
        userTeam={userTeam}
      />

      {/* Main layout */}
      <div className="draft-main">
        {/* Left panel: Big Board / Roster / Log tabs */}
        <div className="draft-left">
          <div className="panel-tabs">
            <button
              className={`panel-tab ${activeTab === 'board' ? 'active' : ''}`}
              onClick={() => setActiveTab('board')}
            >
              Big Board
              <span className="tab-badge">{draft.availablePlayers.length}</span>
            </button>
            <button
              className={`panel-tab ${activeTab === 'roster' ? 'active' : ''}`}
              onClick={() => setActiveTab('roster')}
            >
              My Roster
              <span className="tab-badge">{userRoster.length}</span>
            </button>
            <button
              className={`panel-tab ${activeTab === 'log' ? 'active' : ''}`}
              onClick={() => setActiveTab('log')}
            >
              Draft Log
              <span className="tab-badge">{draft.draftLog.length}</span>
            </button>
          </div>

          {activeTab === 'board' && (
            <div className="board-panel">
              {/* Position filter */}
              <div className="position-filters">
                {positions.map((pos) => (
                  <button
                    key={pos}
                    className={`pos-filter ${filterPos === pos ? 'active' : ''}`}
                    onClick={() => setFilterPos(pos)}
                    style={filterPos === pos && pos !== 'ALL'
                      ? { backgroundColor: POSITION_COLORS[pos], borderColor: POSITION_COLORS[pos] }
                      : {}
                    }
                  >
                    {pos}
                  </button>
                ))}
              </div>

              <div className="player-list">
                {filteredPlayers.length === 0 ? (
                  <div className="empty-state">No players available at this position</div>
                ) : (
                  filteredPlayers.map((player) => (
                    <PlayerCard
                      key={player.id}
                      player={player}
                      isUserTurn={draft.isUserTurn}
                      teamNeeds={userTeam?.needs || []}
                      onClick={() => draft.isUserTurn && draft.executePick(player.id)}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'roster' && (
            <TeamRoster
              roster={userRoster}
              team={userTeam}
              currentRound={draft.currentPick?.round || 4}
            />
          )}

          {activeTab === 'log' && (
            <DraftLog log={draft.draftLog} teams={TEAMS} />
          )}
        </div>

        {/* Right panel: All teams rosters */}
        <div className="draft-right">
          <h3 className="right-panel-title">All Teams</h3>
          <div className="all-teams-list">
            {TEAMS.map((team) => {
              const roster = draft.getTeamRoster(team.id);
              const isUserTeam = team.id === draft.userTeamId;
              const isOnClock = draft.currentTeam?.id === team.id;

              return (
                <div
                  key={team.id}
                  className={`team-summary ${isUserTeam ? 'user-team' : ''} ${isOnClock ? 'on-clock' : ''}`}
                >
                  <div className="team-summary-header">
                    <div className="team-summary-info">
                      {isOnClock && <div className="on-clock-dot" />}
                      <span className="team-summary-abbr">{team.abbr}</span>
                      {isUserTeam && <span className="you-tag">YOU</span>}
                    </div>
                    <div className="team-summary-needs">
                      {team.needs.map((n) => (
                        <span key={n} className="need-mini">{n}</span>
                      ))}
                    </div>
                  </div>
                  <div className="team-summary-picks">
                    {roster.map((p) => (
                      <div key={p.id} className="pick-pill" title={`R${p.round}: ${p.name}`}>
                        <span
                          className="pick-pill-pos"
                          style={{ backgroundColor: POSITION_COLORS[p.position] }}
                        >
                          {p.position}
                        </span>
                        <span className="pick-pill-name">{p.name.split(' ').pop()}</span>
                      </div>
                    ))}
                    {Array.from({ length: 4 - roster.length }).map((_, i) => (
                      <div key={`empty-${i}`} className="pick-pill empty">
                        <span className="pick-pill-empty">—</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
