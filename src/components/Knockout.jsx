import { useState, useEffect } from "react";

function TieCard({ tie }) {
  // tie is an array of 1 or 2 legs
  const leg1 = tie.find((m) => m.leg === "1/2") || tie[0];
  const leg2 = tie.find((m) => m.leg === "2/2") || tie[1];

  // Determine the two teams from leg1
  const team1 = { id: leg1.home_team_id, name: leg1.home_team_name, logo: leg1.home_logo };
  const team2 = { id: leg1.away_team_id, name: leg1.away_team_name, logo: leg1.away_logo };

  // Aggregate scores
  const t1Leg1 = Number(leg1.home_score) || 0;
  const t2Leg1 = Number(leg1.away_score) || 0;
  const t1Leg2 = leg2 ? Number(leg2.away_score) || 0 : 0; // team1 is away in leg2
  const t2Leg2 = leg2 ? Number(leg2.home_score) || 0 : 0;
  const t1Agg = t1Leg1 + t1Leg2;
  const t2Agg = t2Leg1 + t2Leg2;

  const hasScores = tie.some((m) => m.home_score != null);
  const allFinished = tie.every((m) => ["Full Time", "After Extra Time", "Finished"].includes(m.state));
  const isLive = tie.some((m) => ["Live", "1st Half", "2nd Half", "HT", "Extra Time"].includes(m.state));

  return (
    <div className="ko-tie">
      <div className={`ko-team ${allFinished && t1Agg > t2Agg ? "winner" : ""}`}>
        <img className="ko-logo" src={team1.logo || ""} alt="" onError={(e) => { e.target.style.visibility = "hidden"; }} />
        <span className="ko-name">{team1.name}</span>
        {hasScores && (
          <div className="ko-scores">
            <span className="ko-leg-score">{leg1.home_score ?? "-"}</span>
            {leg2 && <span className="ko-leg-score">{leg2.away_score ?? "-"}</span>}
            {leg2 && <span className="ko-agg">({t1Agg})</span>}
          </div>
        )}
      </div>
      <div className={`ko-team ${allFinished && t2Agg > t1Agg ? "winner" : ""}`}>
        <img className="ko-logo" src={team2.logo || ""} alt="" onError={(e) => { e.target.style.visibility = "hidden"; }} />
        <span className="ko-name">{team2.name}</span>
        {hasScores && (
          <div className="ko-scores">
            <span className="ko-leg-score">{leg1.away_score ?? "-"}</span>
            {leg2 && <span className="ko-leg-score">{leg2.home_score ?? "-"}</span>}
            {leg2 && <span className="ko-agg">({t2Agg})</span>}
          </div>
        )}
      </div>
      {!hasScores && (
        <div className="ko-date">
          {new Date(leg1.kickoff_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </div>
      )}
      {isLive && <div className="ko-live-badge">LIVE</div>}
    </div>
  );
}

export default function Knockout({ api, league }) {
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.knockout()
      .then((data) => setStages(Array.isArray(data) ? data : []))
      .catch(() => setStages([]))
      .finally(() => setLoading(false));
  }, [api, league]);

  if (loading) return <div className="loader">Loading bracket...</div>;
  if (stages.length === 0) return <div className="empty">No knockout data available</div>;

  return (
    <div className="ko-container">
      {stages.map((stage, i) => (
        <div className="ko-stage" key={i}>
          <div className="ko-stage-header">{stage.stage_name}</div>
          <div className="ko-ties">
            {stage.ties.map((tie, j) => (
              <TieCard key={j} tie={tie} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
