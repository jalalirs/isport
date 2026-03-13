import { api } from "../api";
import usePolling from "../hooks/usePolling";

function MatchCard({ match }) {
  const st = match.status || match.state || "";
  const isLive = st === "L" || st === "LIVE" || st === "HT" || st === "INPLAY" || st === "1H" || st === "2H";
  const isFinished = st === "FT" || st === "C" || st === "FINISHED" || st === "FT_PEN";

  let statusClass = "upcoming";
  let statusText = st || "TBD";

  if (isLive) {
    statusClass = "live";
    statusText = match.minute ? `${match.minute}'` : "LIVE";
  } else if (isFinished) {
    statusClass = "completed";
    statusText = "FT";
  } else if (match.kickoff_date || match.starting_at) {
    const d = new Date(match.kickoff_date || match.starting_at);
    statusText = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return (
    <div className="match-card">
      <div className={`match-status ${statusClass}`}>{statusText}</div>
      <div className="match-teams">
        <div className="match-team">
          <span className="name">{match.home_team_name || match.home_team}</span>
          <span className="score">{match.home_score ?? "-"}</span>
        </div>
        <div className="match-team">
          <span className="name">{match.away_team_name || match.away_team}</span>
          <span className="score">{match.away_score ?? "-"}</span>
        </div>
      </div>
    </div>
  );
}

export default function LiveMatches() {
  const { data, error, loading, lastUpdated, refresh } = usePolling(api.liveMatches, 15000);

  if (loading) return <div className="loader">Loading live matches...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  const matches = data?.data || data || [];

  return (
    <div className="card">
      <div className="card-title">Live Matches</div>
      {matches.length === 0 ? (
        <div className="empty">No live matches right now</div>
      ) : (
        matches.map((m) => <MatchCard key={m.match_id || m.id} match={m} />)
      )}
      <div className="refresh-bar">
        <span>{lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : ""}</span>
        <button onClick={refresh}>Refresh</button>
      </div>
    </div>
  );
}
