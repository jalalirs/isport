import { useState, useEffect } from "react";

function PlayerRow({ player }) {
  return (
    <div className="lineup-player">
      <span className="lineup-number">{player.shirt_number || "-"}</span>
      <span className="lineup-name">
        {player.player_name}
        {player.is_captain === true || player.is_captain === "True" ? " (C)" : ""}
      </span>
      <span className="lineup-pos">{player.match_position || ""}</span>
    </div>
  );
}

export default function MatchLineups({ matchId, api }) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.matchLineups(matchId)
      .then((data) => setTeams(Array.isArray(data) ? data : []))
      .catch(() => setTeams([]))
      .finally(() => setLoading(false));
  }, [matchId, api]);

  if (loading) return <div className="loader">Loading lineups...</div>;
  if (teams.length === 0) return <div className="card"><div className="empty">No lineup data</div></div>;

  return (
    <div className="lineups-container">
      {teams.map((team, i) => (
        <div className="card lineup-card" key={i}>
          {team.formation && (
            <div className="card-title">Formation: {team.formation}</div>
          )}
          <div className="lineup-section">
            <div className="lineup-section-label">Starters</div>
            {(team.starters || []).map((p, j) => <PlayerRow key={j} player={p} />)}
          </div>
          {(team.substitutes || []).length > 0 && (
            <div className="lineup-section">
              <div className="lineup-section-label">Substitutes</div>
              {team.substitutes.map((p, j) => <PlayerRow key={j} player={p} />)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
