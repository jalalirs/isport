import { useState, useEffect, useCallback } from "react";
import { fetchLeagues, createLeagueApi } from "./api";
import MatchesTab from "./components/MatchesTab";
import LeaguesTab from "./components/LeaguesTab";
import LeagueDetail from "./components/LeagueDetail";
import MatchDetail from "./components/MatchDetail";

export default function App() {
  const [leagues, setLeagues] = useState([]);
  const [activeTab, setActiveTab] = useState("matches");
  // League detail drill-in
  const [selectedLeague, setSelectedLeague] = useState(null);
  // Match detail drill-in
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [matchLeague, setMatchLeague] = useState(null);

  useEffect(() => {
    fetchLeagues()
      .then((data) => setLeagues(data))
      .catch(() => setLeagues([
        { prefix: "spl", name: "Saudi Pro League" },
        { prefix: "epl", name: "Premier League" },
      ]));
  }, []);

  const handleSelectMatch = useCallback((match, leaguePrefix) => {
    setSelectedMatch(match);
    setMatchLeague(leaguePrefix);
  }, []);

  const handleBack = useCallback(() => {
    if (selectedMatch) {
      setSelectedMatch(null);
      setMatchLeague(null);
    } else if (selectedLeague) {
      setSelectedLeague(null);
    }
  }, [selectedMatch, selectedLeague]);

  const handleSelectLeague = useCallback((league) => {
    setSelectedLeague(league);
  }, []);

  // Drill-in: Match detail
  if (selectedMatch && matchLeague) {
    const api = createLeagueApi(matchLeague);
    return (
      <div className="app">
        <div className="header">
          <button className="back-btn" onClick={handleBack}>&#8592;</button>
          <h1>iSport</h1>
        </div>
        <div className="content">
          <MatchDetail match={selectedMatch} api={api} league={matchLeague} />
        </div>
      </div>
    );
  }

  // Drill-in: League detail
  if (selectedLeague) {
    const api = createLeagueApi(selectedLeague.prefix);
    return (
      <div className="app">
        <div className="header">
          <button className="back-btn" onClick={handleBack}>&#8592;</button>
          <h1>{selectedLeague.name}</h1>
        </div>
        <div className="content">
          <LeagueDetail
            api={api}
            league={selectedLeague.prefix}
            onSelectMatch={(m) => handleSelectMatch(m, selectedLeague.prefix)}
          />
        </div>
      </div>
    );
  }

  // Main view with bottom tabs
  return (
    <div className="app">
      <div className="header">
        <h1>iSport</h1>
      </div>

      <div className="content">
        {activeTab === "matches" && (
          <MatchesTab leagues={leagues} onSelectMatch={handleSelectMatch} />
        )}
        {activeTab === "leagues" && (
          <LeaguesTab leagues={leagues} onSelectLeague={handleSelectLeague} />
        )}
      </div>

      <div className="bottom-tabs">
        <button
          className={`bottom-tab ${activeTab === "matches" ? "active" : ""}`}
          onClick={() => setActiveTab("matches")}
        >
          <span className="bottom-tab-icon">&#9917;</span>
          <span className="bottom-tab-label">Matches</span>
        </button>
        <button
          className={`bottom-tab ${activeTab === "leagues" ? "active" : ""}`}
          onClick={() => setActiveTab("leagues")}
        >
          <span className="bottom-tab-icon">&#127942;</span>
          <span className="bottom-tab-label">Leagues</span>
        </button>
      </div>
    </div>
  );
}
