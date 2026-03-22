import { useState } from "react";
import Standings from "./Standings";
import Fixtures from "./Fixtures";
import Scorers from "./Scorers";
import TeamStats from "./TeamStats";
import Knockout from "./Knockout";

const KNOCKOUT_LEAGUES = ["ucl"];

export default function LeagueDetail({ api, league, onSelectMatch }) {
  const hasKnockout = KNOCKOUT_LEAGUES.includes(league);
  const tabs = hasKnockout
    ? ["Table", "Knockout", "Fixtures", "Stats", "Teams"]
    : ["Table", "Fixtures", "Stats", "Teams"];

  const [activeTab, setActiveTab] = useState(tabs[0]);

  return (
    <>
      <div className="sub-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`sub-tab ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Table" && <Standings api={api} league={league} />}
      {activeTab === "Knockout" && <Knockout api={api} league={league} />}
      {activeTab === "Fixtures" && <Fixtures api={api} league={league} onSelectMatch={onSelectMatch} />}
      {activeTab === "Stats" && <Scorers api={api} league={league} />}
      {activeTab === "Teams" && <TeamStats api={api} league={league} />}
    </>
  );
}
