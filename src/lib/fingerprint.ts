const STORAGE_KEY = "visitor_fp";

export async function getVisitorFingerprint(): Promise<string> {
  // Return cached fingerprint if exists
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) return cached;

  let fp: string;

  try {
    // Try crypto.subtle (requires HTTPS)
    const data = [
      navigator.userAgent,
      navigator.language,
      screen.width,
      screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    ].join("|");

    const encoded = new TextEncoder().encode(data);
    const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    fp = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    // Fallback for HTTP (local dev) — random ID persisted in localStorage
    fp = Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  localStorage.setItem(STORAGE_KEY, fp);
  return fp;
}