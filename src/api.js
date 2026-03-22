// API_BASE is empty in dev (Vite proxy handles routing).
// In production (nginx), requests go to same origin which nginx proxies.
const API_BASE = "";

async function fetchApi(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export function createLeagueApi(league) {
  return {
    liveMatches: () => fetchApi(`/${league}/matches/live`),
    upcomingMatches: (limit = 30) => fetchApi(`/${league}/matches/upcoming?limit=${limit}`),
    recentMatches: (limit = 30) => fetchApi(`/${league}/matches/recent?limit=${limit}`),
    matchDetail: (id) => fetchApi(`/${league}/matches/${id}`),
    matchEvents: (id) => fetchApi(`/${league}/matches/${id}/events`),
    matchCommentary: (id) => fetchApi(`/${league}/matches/${id}/commentary`),
    matchVideos: (id) => fetchApi(`/${league}/matches/${id}/videos`),
    matchLineups: (id) => fetchApi(`/${league}/matches/${id}/lineups`),
    matchStats: (id) => fetchApi(`/${league}/matches/${id}/stats`),
    standings: (limit = 20) => fetchApi(`/${league}/standings?limit=${limit}`),
    scorers: (limit = 15) => fetchApi(`/${league}/scorers?limit=${limit}`),
    gameweeks: () => fetchApi(`/${league}/gameweeks`),
    gameweekMatches: (n) => fetchApi(`/${league}/gameweeks/${n}/matches`),
    topStats: (top = 3) => fetchApi(`/${league}/top-stats?top=${top}`),
    topTeamStats: (top = 3) => fetchApi(`/${league}/top-team-stats?top=${top}`),
    teamStats: (category) => fetchApi(`/${league}/team-stats${category ? `?category=${category}` : ""}`),
    stages: () => fetchApi(`/${league}/stages`),
    knockout: () => fetchApi(`/${league}/knockout`),
    h2h: (team1, team2) => fetchApi(`/${league}/h2h?team1=${team1}&team2=${team2}`),
    recentVideos: (limit = 5) => fetchApi(`/${league}/videos/recent?limit=${limit}`),
    news: (q, count = 8) => fetchApi(`/${league}/news?q=${encodeURIComponent(q || league)}&count=${count}`),
  };
}

export const fetchLeagues = () => fetchApi("/leagues");
