export async function getVisitorFingerprint(): Promise<string> {
    const signals = [
      navigator.userAgent,
      navigator.language,
      String(screen.width) + "x" + String(screen.height),
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      String(navigator.hardwareConcurrency ?? ""),
    ].join("|");
  
    const encoded = new TextEncoder().encode(signals);
    const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }