import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { api } from "../api";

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

function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function matchDateKey(raw) {
  // Parse kickoff_date like "2026-03-12 19:00:00+00:00" and get LOCAL date
  const d = new Date(raw);
  return dateKey(d);
}

function dateLabel(d) {
  const today = new Date();
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dMid = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((dMid - todayMid) / 86400000);
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
}

function MatchRow({ match, onClick }) {
  const st = match.status || match.state || "";
  const isLive = st === "L" || st === "LIVE" || st === "HT" || st === "INPLAY" || st === "1H" || st === "2H";
  const isFinished = st === "FT" || st === "C" || st === "FINISHED" || st === "FT_PEN";

  let center;
  if (isLive) {
    center = (
      <div className="match-center live">
        <span className="match-score-inline">
          {match.home_score} - {match.away_score}
        </span>
        <span className="match-live-badge">{match.minute ? `${match.minute}'` : "LIVE"}</span>
      </div>
    );
  } else if (isFinished) {
    center = (
      <div className="match-center finished">
        <span className="match-score-inline">
          {match.home_score} - {match.away_score}
        </span>
        <span className="match-ft">FT</span>
      </div>
    );
  } else {
    const d = new Date(match.kickoff_date || match.starting_at);
    center = (
      <div className="match-center upcoming">
        <span className="match-time">
          {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    );
  }

  return (
    <div className="game-row" onClick={() => onClick(match)}>
      <div className="game-team home">
        <span className="game-team-name">{match.home_team_name || match.home_team}</span>
      </div>
      {center}
      <div className="game-team away">
        <span className="game-team-name">{match.away_team_name || match.away_team}</span>
      </div>
    </div>
  );
}

export default function Games({ onSelectMatch }) {
  const dates = useMemo(buildDates, []);
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
  const [allMatches, setAllMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const stripRef = useRef(null);
  const todayRef = useRef(null);

  const fetchMatches = useCallback(async () => {
    try {
      setLoading(true);
      const [recent, upcoming, live] = await Promise.all([
        api.recentMatches(50),
        api.upcomingMatches(50),
        api.liveMatches().catch(() => []),
      ]);
      const recentArr = Array.isArray(recent) ? recent : recent?.data || [];
      const upcomingArr = Array.isArray(upcoming) ? upcoming : upcoming?.data || [];
      const liveArr = Array.isArray(live) ? live : live?.data || [];

      const byId = new Map();
      // live matches override others
      [...recentArr, ...upcomingArr, ...liveArr].forEach((m) => {
        byId.set(m.match_id, m);
      });
      liveArr.forEach((m) => byId.set(m.match_id, { ...byId.get(m.match_id), ...m }));

      setAllMatches(Array.from(byId.values()));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMatches();
    const id = setInterval(fetchMatches, 30000);
    return () => clearInterval(id);
  }, [fetchMatches]);

  // Scroll to today on mount
  useEffect(() => {
    if (todayRef.current) {
      todayRef.current.scrollIntoView({ inline: "center", behavior: "instant" });
    }
  }, []);

  const filteredMatches = useMemo(() => {
    return allMatches
      .filter((m) => {
        return matchDateKey(m.kickoff_date || m.starting_at) === selectedDate;
      })
      .sort((a, b) => {
        const da = new Date(a.kickoff_date || a.starting_at);
        const db = new Date(b.kickoff_date || b.starting_at);
        return da - db;
      });
  }, [allMatches, selectedDate]);

  return (
    <>
      <div className="date-strip" ref={stripRef}>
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

      <div className="date-label">{dateLabel(dates.find((d) => dateKey(d) === selectedDate) || new Date())}</div>

      {loading && <div className="loader">Loading matches...</div>}
      {error && <div className="error">Error: {error}</div>}

      {!loading && !error && filteredMatches.length === 0 && (
        <div className="empty">No matches on this day</div>
      )}

      {!loading && filteredMatches.length > 0 && (
        <div className="card">
          {filteredMatches.map((m) => (
            <MatchRow key={m.match_id} match={m} onClick={onSelectMatch} />
          ))}
        </div>
      )}
    </>
  );
}
