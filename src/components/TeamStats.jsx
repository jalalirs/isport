import { useState, useEffect } from "react";

const CATEGORY_LABELS = {
  GOALS: "Goals",
  BALL_POSSESSION: "Possession",
  ATTACKS: "Attacks",
  DANGEROUS_ATTACKS: "Dangerous attacks",
  SHOTS_TOTAL: "Shots",
  SHOTS_ON_TARGET: "Shots on target",
  CORNERS: "Corners",
  TACKLES: "Tackles",
  FOULS: "Fouls",
  YELLOWCARDS: "Yellow cards",
  REDCARDS: "Red cards",
  CLEANSHEET: "Clean sheets",
  SAVES: "Saves",
  INTERCEPTIONS: "Interceptions",
};

const CATEGORY_ORDER = [
  "GOALS", "BALL_POSSESSION", "SHOTS_ON_TARGET", "ATTACKS",
  "DANGEROUS_ATTACKS", "CORNERS", "TACKLES", "CLEANSHEET",
  "SAVES", "INTERCEPTIONS", "FOULS", "YELLOWCARDS", "REDCARDS",
  "SHOTS_TOTAL",
];

function TeamRow({ team, isTop }) {
  return (
    <div className="top-stat-player">
      <img
        className="top-stat-avatar"
        src={team.image_path || ""}
        alt=""
        onError={(e) => { e.target.style.display = "none"; }}
      />
      <span className="top-stat-name">{team.team_name || `Team ${team.team_id}`}</span>
      <span className={`top-stat-value ${isTop ? "top" : ""}`}>{Math.round(team.value)}</span>
    </div>
  );
}

export default function TeamStats({ api, league }) {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.topTeamStats(3)
      .then((data) => setStats(typeof data === "object" && !Array.isArray(data) ? data : {}))
      .catch(() => setStats({}))
      .finally(() => setLoading(false));
  }, [api, league]);

  if (loading) return <div className="loader">Loading team stats...</div>;

  const categories = CATEGORY_ORDER.filter((c) => stats[c] && stats[c].length > 0);

  if (categories.length === 0) return <div className="empty">No team stats available</div>;

  return (
    <div className="top-stats-container">
      <div className="top-stats-title">Top stats</div>
      {categories.map((cat) => (
        <div className="top-stat-card" key={cat}>
          <div className="top-stat-header">
            <span className="top-stat-category">{CATEGORY_LABELS[cat] || cat}</span>
            <span className="top-stat-arrow">&#8250;</span>
          </div>
          {stats[cat].map((t, i) => (
            <TeamRow key={t.team_id} team={t} isTop={i === 0} />
          ))}
        </div>
      ))}
    </div>
  );
}
