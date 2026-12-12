/**
 * Origins allowed for CORS (Express + Socket.IO).
 * Empty env ⇒ allow any origin (callback passes through).
 * Non-empty env ⇒ only listed origins; in non-production, Vite defaults are always included
 * so a production-only FRONTEND_URL in .env does not block http://localhost:5173.
 */
export function getAllowedOrigins() {
  const fromEnv = (process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  if (fromEnv.length === 0) {
    return [];
  }

  const devExtras =
    process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:5173", "http://127.0.0.1:5173"];

  return [...new Set([...fromEnv, ...devExtras])];
}
