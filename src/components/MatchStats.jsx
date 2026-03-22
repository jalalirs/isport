import { useState, useEffect } from "react";

export default function MatchStats({ matchId, api }) {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.matchStats(matchId)
      .then((data) => setStats(Array.isArray(data) ? data : []))
      .catch(() => setStats([]))
      .finally(() => setLoading(false));
  }, [matchId, api]);

  if (loading) return <div className="loader">Loading stats...</div>;
  if (stats.length === 0) return <div className="card"><div className="empty">No stats available</div></div>;

  // Group stats by name, pivot by team
  const teamIds = [...new Set(stats.map((s) => s.team_id))];
  const statMap = {};
  for (const s of stats) {
    if (!statMap[s.stat_name]) statMap[s.stat_name] = {};
    statMap[s.stat_name][s.team_id] = Number(s.stat_value) || 0;
  }

  return (
    <div className="card">
      <div className="stat-bars">
        {Object.entries(statMap).map(([name, vals]) => {
          const home = vals[teamIds[0]] || 0;
          const away = vals[teamIds[1]] || 0;
          const total = home + away || 1;
          const homePct = (home / total) * 100;
          return (
            <div className="stat-row" key={name}>
              <span className="stat-val">{home}</span>
              <div className="stat-bar-container">
                <div className="stat-label">{name.replace(/_/g, " ")}</div>
                <div className="stat-bar">
                  <div className="stat-bar-home" style={{ width: `${homePct}%` }} />
                  <div className="stat-bar-away" style={{ width: `${100 - homePct}%` }} />
                </div>
              </div>
              <span className="stat-val">{away}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
