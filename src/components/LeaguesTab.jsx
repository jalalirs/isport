const LEAGUE_FLAGS = {
  spl: "SA",
  epl: "EN",
  laliga: "ES",
  seriea: "IT",
  ligue1: "FR",
  bundesliga: "DE",
  ucl: "EU",
};

export default function LeaguesTab({ leagues, onSelectLeague }) {
  return (
    <div className="leagues-list">
      {leagues.map((league) => (
        <div
          key={league.prefix}
          className="league-card"
          onClick={() => onSelectLeague(league)}
        >
          <span className="league-flag">{LEAGUE_FLAGS[league.prefix] || league.prefix.toUpperCase()}</span>
          <div className="league-card-info">
            <span className="league-card-name">{league.name}</span>
            <span className="league-card-prefix">{league.prefix.toUpperCase()}</span>
          </div>
          <span className="league-card-arrow">&#8250;</span>
        </div>
      ))}
    </div>
  );
}
