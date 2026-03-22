import { useState, useEffect } from "react";

const CATEGORY_LABELS = {
  GOALS: "Top scorer",
  ASSISTS: "Assists",
  YELLOWCARDS: "Yellow cards",
  REDCARDS: "Red cards",
  CLEANSHEET: "Clean sheets",
  APPEARANCES: "Appearances",
  MINUTES_PLAYED: "Minutes played",
  SHOTS_ON_TARGET: "Shots on target",
  KEY_PASSES: "Key passes",
  TACKLES: "Tackles",
  SAVES: "Saves",
  INTERCEPTIONS: "Interceptions",
  SUCCESSFUL_DRIBBLES: "Dribbles",
};

const CATEGORY_ORDER = [
  "GOALS", "ASSISTS", "CLEANSHEET", "YELLOWCARDS",
  "SHOTS_ON_TARGET", "KEY_PASSES", "TACKLES", "SAVES",
  "INTERCEPTIONS", "SUCCESSFUL_DRIBBLES", "APPEARANCES",
  "MINUTES_PLAYED", "REDCARDS",
];

function PlayerRow({ player, isTop }) {
  return (
    <div className="top-stat-player">
      <img
        className="top-stat-avatar"
        src={player.image_path || ""}
        alt=""
        onError={(e) => { e.target.style.display = "none"; }}
      />
      <span className="top-stat-name">{player.player_name}</span>
      <span className="top-stat-team-name">{player.team_name || ""}</span>
      <span className={`top-stat-value ${isTop ? "top" : ""}`}>{player.value}</span>
    </div>
  );
}

export default function Scorers({ api, league }) {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.topStats(3)
      .then((data) => setStats(typeof data === "object" && !Array.isArray(data) ? data : {}))
      .catch(() => setStats({}))
      .finally(() => setLoading(false));
  }, [api, league]);

  if (loading) return <div className="loader">Loading stats...</div>;

  const categories = CATEGORY_ORDER.filter((c) => stats[c] && stats[c].length > 0);

  if (categories.length === 0) return <div className="empty">No player stats available</div>;

  return (
    <div className="top-stats-container">
      <div className="top-stats-title">Top stats</div>
      {categories.map((cat) => (
        <div className="top-stat-card" key={cat}>
          <div className="top-stat-header">
            <span className="top-stat-category">{CATEGORY_LABELS[cat] || cat}</span>
            <span className="top-stat-arrow">&#8250;</span>
          </div>
          {stats[cat].map((p, i) => (
            <PlayerRow key={p.player_id} player={p} isTop={i === 0} />
          ))}
        </div>
      ))}
    </div>
  );
}
