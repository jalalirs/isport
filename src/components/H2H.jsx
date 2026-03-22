import { useState, useEffect } from "react";

export default function H2H({ api, team1, team2 }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!team1 || !team2) {
      setLoading(false);
      return;
    }
    api.h2h(team1, team2)
      .then((data) => setMatches(Array.isArray(data) ? data : []))
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  }, [api, team1, team2]);

  if (loading) return <div className="loader">Loading H2H...</div>;
  if (matches.length === 0) return <div className="card"><div className="empty">No head-to-head data</div></div>;

  // Calculate record
  let t1Wins = 0, t2Wins = 0, draws = 0;
  for (const m of matches) {
    const hs = Number(m.home_score) || 0;
    const as = Number(m.away_score) || 0;
    if (hs === as) draws++;
    else if (
      (String(m.home_team_id) === String(team1) && hs > as) ||
      (String(m.away_team_id) === String(team1) && as > hs)
    ) t1Wins++;
    else t2Wins++;
  }

  return (
    <div className="card">
      <div className="card-title">Head to Head</div>
      <div className="h2h-summary">
        <span className="h2h-val">{t1Wins}</span>
        <span className="h2h-label">Wins</span>
        <span className="h2h-val">{draws}</span>
        <span className="h2h-label">Draws</span>
        <span className="h2h-val">{t2Wins}</span>
        <span className="h2h-label">Wins</span>
      </div>
      <div className="h2h-matches">
        {matches.map((m, i) => (
          <div className="h2h-row" key={i}>
            <span className="h2h-date">
              {new Date(m.kickoff_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
            </span>
            <span className="h2h-teams">
              {m.home_team_name} {m.home_score} - {m.away_score} {m.away_team_name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
