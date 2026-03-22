import { useState, useEffect } from "react";

export default function Standings({ api, league }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.standings(30)
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [api, league]);

  if (loading) return <div className="loader">Loading standings...</div>;
  if (rows.length === 0) return <div className="empty">No standings data</div>;

  return (
    <div className="card">
      <table className="standings-table">
        <thead>
          <tr>
            <th className="pos">#</th>
            <th>Team</th>
            <th className="num">P</th>
            <th className="num">W</th>
            <th className="num">D</th>
            <th className="num">L</th>
            <th className="num">GD</th>
            <th className="pts">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="pos">{r.position}</td>
              <td className="team-name">{r.team_name || `Team ${r.team_id}`}</td>
              <td className="num">{r.played}</td>
              <td className="num">{r.won}</td>
              <td className="num">{r.drawn}</td>
              <td className="num">{r.lost}</td>
              <td className="num">{r.goal_difference}</td>
              <td className="pts">{r.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
