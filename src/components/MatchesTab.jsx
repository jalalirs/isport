import { useState, useEffect, useMemo, useRef } from "react";
import { createLeagueApi } from "../api";

function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildDates() {
  const dates = [];
  const now = new Date();
  for (let i = -7; i <= 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function dateLabel(d) {
  const today = new Date();
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

function MatchRow({ match, onClick }) {
  const st = match.status || "";
  const isLive = ["L", "LIVE", "HT", "1H", "2H"].includes(st);
  const isFT = ["FT", "C", "FINISHED"].includes(st);

  return (
    <div className="game-row" onClick={onClick}>
      <div className="game-team home">
        <span className="game-team-name">{match.home_team_name}</span>
      </div>
      <div className={`match-center ${isLive ? "live" : isFT ? "finished" : "upcoming"}`}>
        {isLive || isFT ? (
          <>
            <span className="match-score-inline">{match.home_score} - {match.away_score}</span>
            {isLive ? <span className="match-live-badge">LIVE</span> : <span className="match-ft">FT</span>}
          </>
        ) : (
          <span className="match-time">
            {new Date(match.kickoff_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </div>
      <div className="game-team away">
        <span className="game-team-name">{match.away_team_name}</span>
      </div>
    </div>
  );
}

export default function MatchesTab({ leagues, onSelectMatch }) {
  const dates = useMemo(buildDates, []);
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
  const [matchesByLeague, setMatchesByLeague] = useState({});
  const [loading, setLoading] = useState(true);
  const todayRef = useRef(null);

  useEffect(() => {
    if (todayRef.current) {
      todayRef.current.scrollIntoView({ inline: "center", behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    if (leagues.length === 0) return;
    setLoading(true);

    const fetches = leagues.map(async (league) => {
      const api = createLeagueApi(league.prefix);
      try {
        const [recent, upcoming, live] = await Promise.all([
          api.recentMatches(50).catch(() => []),
          api.upcomingMatches(50).catch(() => []),
          api.liveMatches().catch(() => []),
        ]);
        const all = [...(Array.isArray(recent) ? recent : []),
                     ...(Array.isArray(upcoming) ? upcoming : []),
                     ...(Array.isArray(live) ? live : [])];
        // Dedupe by match_id, live overrides
        const byId = new Map();
        all.forEach((m) => byId.set(m.match_id, m));
        if (Array.isArray(live)) live.forEach((m) => byId.set(m.match_id, { ...byId.get(m.match_id), ...m }));
        return { prefix: league.prefix, name: league.name, matches: Array.from(byId.values()) };
      } catch {
        return { prefix: league.prefix, name: league.name, matches: [] };
      }
    });

    Promise.all(fetches).then((results) => {
      const grouped = {};
      for (const r of results) {
        grouped[r.prefix] = { name: r.name, matches: r.matches };
      }
      setMatchesByLeague(grouped);
      setLoading(false);
    });
  }, [leagues]);

  // Filter by selected date
  const filtered = useMemo(() => {
    const result = [];
    for (const [prefix, data] of Object.entries(matchesByLeague)) {
      const dayMatches = data.matches
        .filter((m) => {
          const d = new Date(m.kickoff_date);
          return dateKey(d) === selectedDate;
        })
        .sort((a, b) => new Date(a.kickoff_date) - new Date(b.kickoff_date));
      if (dayMatches.length > 0) {
        result.push({ prefix, name: data.name, matches: dayMatches });
      }
    }
    return result;
  }, [matchesByLeague, selectedDate]);

  return (
    <>
      {/* Date strip */}
      <div className="date-strip">
        {dates.map((d) => {
          const key = dateKey(d);
          const isToday = key === dateKey(new Date());
          return (
            <button
              key={key}
              ref={isToday ? todayRef : null}
              className={`date-chip ${selectedDate === key ? "active" : ""} ${isToday ? "today" : ""}`}
              onClick={() => setSelectedDate(key)}
            >
              <span className="date-day">{d.toLocaleDateString(undefined, { weekday: "short" })}</span>
              <span className="date-num">{d.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="date-label">
        {dateLabel(dates.find((d) => dateKey(d) === selectedDate) || new Date())}
      </div>

      {loading && <div className="loader">Loading matches...</div>}

      {!loading && filtered.length === 0 && (
        <div className="empty">No matches on this day</div>
      )}

      {!loading && filtered.map((group) => (
        <div key={group.prefix} className="league-group">
          <div className="league-group-header">
            <span className="league-group-name">{group.name}</span>
            <span className="league-group-count">{group.matches.length}</span>
          </div>
          <div className="card">
            {group.matches.map((m) => (
              <MatchRow
                key={m.match_id}
                match={m}
                onClick={() => onSelectMatch(m, group.prefix)}
              />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
