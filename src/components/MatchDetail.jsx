import { useState, useEffect, useCallback } from "react";
import { api } from "../api";

const EVENT_ICONS = {
  goal: "\u26bd",
  "penalty goal": "\u26bd",
  "own goal": "\u26bd",
  "yellow card": "\ud83d\udfe8",
  "yellowred card": "\ud83d\udfe5",
  "red card": "\ud83d\udfe5",
  substitution: "\ud83d\udd04",
  "missed penalty": "\u274c",
  var: "\ud83d\udcfa",
};

function EventRow({ event }) {
  const icon = EVENT_ICONS[event.event_type?.toLowerCase()] || "\u25cf";
  return (
    <div className="event-row">
      <span className="event-minute">{event.minute}'</span>
      <span className="event-icon">{icon}</span>
      <span className="event-desc">{event.description}</span>
    </div>
  );
}

export default function MatchDetail({ match }) {
  const [detail, setDetail] = useState(match);
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("summary");
  const [commentary, setCommentary] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  const matchId = match.match_id || match.id;

  const fetchData = useCallback(async () => {
    try {
      const [det, evts, vids] = await Promise.all([
        api.matchDetail(matchId).catch(() => null),
        api.matchEvents(matchId).catch(() => []),
        api.matchVideos(matchId).catch(() => []),
      ]);
      if (det) setDetail(det);
      const evtArr = Array.isArray(evts) ? evts : evts?.data || [];
      setEvents(evtArr.sort((a, b) => (a.minute || 0) - (b.minute || 0)));
      const vidArr = Array.isArray(vids) ? vids : vids?.data || [];
      setVideos(vidArr);
    } catch {
      // keep existing data
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 15000);
    return () => clearInterval(id);
  }, [fetchData]);

  const loadCommentary = useCallback(async () => {
    try {
      const data = await api.matchCommentary(matchId);
      const arr = Array.isArray(data) ? data : data?.data || [];
      setCommentary(arr);
    } catch {
      setCommentary([]);
    }
  }, [matchId]);

  useEffect(() => {
    if (activeTab === "commentary") loadCommentary();
  }, [activeTab, loadCommentary]);

  const st = detail.status || detail.state || "";
  const isLive = st === "L" || st === "LIVE" || st === "HT" || st === "INPLAY" || st === "1H" || st === "2H";
  const isFinished = st === "FT" || st === "C" || st === "FINISHED";
  const kickoff = new Date(detail.kickoff_date || detail.starting_at);

  // Find highlight video (first one, usually the full match highlight)
  const highlightVideo = videos.find(
    (v) => v.youtube_video_id && (!v.start_seconds || v.start_seconds === 0)
  ) || videos[0];

  return (
    <div className="match-detail">
      {/* Score header */}
      <div className="md-header card">
        <div className="md-teams">
          <div className="md-team">
            <span className="md-team-name">{detail.home_team_name || detail.home_team}</span>
          </div>
          <div className="md-score-block">
            {isLive || isFinished ? (
              <>
                <span className="md-score">{detail.home_score} - {detail.away_score}</span>
                {isLive && (
                  <span className="md-live-indicator">
                    {detail.minute ? `${detail.minute}'` : "LIVE"}
                  </span>
                )}
                {isFinished && <span className="md-ft">Full Time</span>}
              </>
            ) : (
              <span className="md-kickoff">
                {kickoff.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>
          <div className="md-team">
            <span className="md-team-name">{detail.away_team_name || detail.away_team}</span>
          </div>
        </div>
        <div className="md-info">
          {detail.stadium_name && <span>{detail.stadium_name}</span>}
          <span>{kickoff.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="md-tabs">
        <button
          className={`md-tab ${activeTab === "summary" ? "active" : ""}`}
          onClick={() => setActiveTab("summary")}
        >
          Summary
        </button>
        <button
          className={`md-tab ${activeTab === "events" ? "active" : ""}`}
          onClick={() => setActiveTab("events")}
        >
          Events
        </button>
        <button
          className={`md-tab ${activeTab === "commentary" ? "active" : ""}`}
          onClick={() => setActiveTab("commentary")}
        >
          Commentary
        </button>
      </div>

      {/* Summary with video */}
      {activeTab === "summary" && (
        <div className="card">
          {highlightVideo?.youtube_video_id ? (
            <div className="video-embed">
              <iframe
                src={`https://www.youtube.com/embed/${highlightVideo.youtube_video_id}${highlightVideo.start_seconds ? `?start=${highlightVideo.start_seconds}` : ""}`}
                title={highlightVideo.title || "Match Highlight"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="empty">No highlights available yet</div>
          )}

          {/* Clip list if multiple videos */}
          {videos.length > 1 && (
            <div className="clip-list">
              {videos.filter((v) => v.youtube_video_id).map((v, i) => (
                <a
                  key={i}
                  className="clip-item"
                  href={`https://www.youtube.com/watch?v=${v.youtube_video_id}${v.start_seconds ? `&t=${v.start_seconds}` : ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="clip-icon">&#9654;</span>
                  <span className="clip-title">{v.title || `Clip ${i + 1}`}</span>
                </a>
              ))}
            </div>
          )}

          {/* Key events below video */}
          {events.filter((e) =>
            ["goal", "penalty goal", "own goal", "red card"].includes(e.event_type?.toLowerCase())
          ).length > 0 && (
            <div className="summary-events">
              <h4>Key Events</h4>
              {events
                .filter((e) =>
                  ["goal", "penalty goal", "own goal", "red card"].includes(e.event_type?.toLowerCase())
                )
                .map((e, i) => (
                  <EventRow key={i} event={e} />
                ))}
            </div>
          )}
        </div>
      )}

      {/* Events */}
      {activeTab === "events" && (
        <div className="card">
          {loading && <div className="loader">Loading events...</div>}
          {!loading && events.length === 0 && (
            <div className="empty">No events yet</div>
          )}
          {events.map((e, i) => (
            <EventRow key={i} event={e} />
          ))}
        </div>
      )}

      {/* Commentary */}
      {activeTab === "commentary" && (
        <div className="card">
          {commentary.length === 0 && <div className="empty">No commentary available</div>}
          {commentary.map((c, i) => (
            <div className="commentary-row" key={i}>
              {c.minute != null && <span className="event-minute">{c.minute}'</span>}
              <span className="commentary-text">{c.comment || c.text || c.description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
