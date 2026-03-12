const API_BASE = import.meta.env.VITE_API_URL || "";
const LEAGUE = import.meta.env.VITE_LEAGUE || "spl";

async function fetchApi(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export const api = {
  health: () => fetchApi("/health"),
  liveMatches: () => fetchApi(`/${LEAGUE}/matches/live`),
  upcomingMatches: (limit = 30) => fetchApi(`/${LEAGUE}/matches/upcoming?limit=${limit}`),
  recentMatches: (limit = 30) => fetchApi(`/${LEAGUE}/matches/recent?limit=${limit}`),
  matchDetail: (id) => fetchApi(`/${LEAGUE}/matches/${id}`),
  matchEvents: (id) => fetchApi(`/${LEAGUE}/matches/${id}/events`),
  matchCommentary: (id) => fetchApi(`/${LEAGUE}/matches/${id}/commentary`),
  matchVideos: (id) => fetchApi(`/${LEAGUE}/matches/${id}/videos`),
  standings: (limit = 20) => fetchApi(`/${LEAGUE}/standings?limit=${limit}`),
  scorers: (limit = 15) => fetchApi(`/${LEAGUE}/scorers?limit=${limit}`),
  recentVideos: (limit = 5) => fetchApi(`/${LEAGUE}/videos/recent?limit=${limit}`),
  news: (q = "SPL", count = 8) => fetchApi(`/${LEAGUE}/news?q=${encodeURIComponent(q)}&count=${count}`),
};
