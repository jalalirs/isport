import { useState, useEffect } from "react";

export default function Fixtures({ api, league }) {
  const [gameweeks, setGameweeks] = useState([]);
  const [selectedGw, setSelectedGw] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchLoading, setMatchLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.gameweeks()
      .then((data) => {
        const gws = Array.isArray(data) ? data : [];
        setGameweeks(gws);
        // Select current or latest gameweek
        const current = gws.find((g) => g.is_current) || gws[gws.length - 1];
        if (current) setSelectedGw(current.gameweek_number);
      })
      .catch(() => setGameweeks([]))
      .finally(() => setLoading(false));
  }, [api, league]);

  useEffect(() => {
    if (selectedGw == null) return;
    setMatchLoading(true);
    api.gameweekMatches(selectedGw)
      .then((data) => setMatches(Array.isArray(data) ? data : []))
      .catch(() => setMatches([]))
      .finally(() => setMatchLoading(false));
  }, [api, selectedGw]);

  if (loading) return <div className="loader">Loading gameweeks...</div>;

  return (
    <>
      <div className="gw-strip">
        {gameweeks.map((gw) => (
          <button
            key={gw.gameweek_number}
            className={`gw-chip ${selectedGw === gw.gameweek_number ? "active" : ""}`}
            onClick={() => setSelectedGw(gw.gameweek_number)}
          >
            {gw.gameweek_number}
          </button>
        ))}
      </div>

      {matchLoading && <div className="loader">Loading matches...</div>}

      {!matchLoading && matches.length === 0 && (
        <div className="empty">No matches for this gameweek</div>
      )}

      {!matchLoading && matches.length > 0 && (
        <div className="card">
          {matches.map((m, i) => {
            const st = m.status || "";
            const isFinished = st === "FT" || st === "C";
            const d = new Date(m.kickoff_date);
            return (
              <div className="game-row" key={i}>
                <div className="game-team home">
                  <span className="game-team-name">{m.home_team_name}</span>
                </div>
                <div className={`match-center ${isFinished ? "finished" : "upcoming"}`}>
                  {isFinished ? (
                    <>
                      <span className="match-score-inline">{m.home_score} - {m.away_score}</span>
                      <span className="match-ft">FT</span>
                    </>
                  ) : (
                    <span className="match-time">
                      {d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                  )}
                </div>
                <div className="game-team away">
                  <span className="game-team-name">{m.away_team_name}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
