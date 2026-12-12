// Single API base for the whole frontend.
// Production: empty string → same-origin relative calls (/api/...), served behind Nginx.
// Local dev: set VITE_API_URL=http://localhost:5000 in frontend/.env.local (or rely on the Vite proxy).
export const API_BASE = (import.meta.env?.VITE_API_URL ?? "").replace(/\/+$/, "");
export const apiUrl = (path) => `${API_BASE}${path}`;
