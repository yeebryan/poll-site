// Gets today's date in UTC format YYYY-MM-DD
function getTodayUTC(): string {
    return new Date().toISOString().slice(0, 10);
  }
  
  // Gets yesterday's date in UTC format YYYY-MM-DD
  function getYesterdayUTC(): string {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  // Interface for streak data
  export interface StreakData {
    count: number;
    lastVotedDate: string;
  }


// Gets the streak data from localStorage
  export function getStreak(): StreakData {
    try {
      const stored = localStorage.getItem("mood_streak");
      if (!stored) return { count: 0, lastVotedDate: "" };
      return JSON.parse(stored) as StreakData;
    } catch {
      return { count: 0, lastVotedDate: "" };
    }
  }



  export function updateStreak(): StreakData {
    const today = getTodayUTC();
    const yesterday = getYesterdayUTC();
    const current = getStreak();
  
    // Already voted today — return existing streak
    if (current.lastVotedDate === today) {
      return current;
    }
  
    // Voted yesterday — increment streak
    if (current.lastVotedDate === yesterday) {
      const updated = { count: current.count + 1, lastVotedDate: today };
      localStorage.setItem("mood_streak", JSON.stringify(updated));
      return updated;
    }
  
    // Missed a day or first time — reset to 1
    const fresh = { count: 1, lastVotedDate: today };
    localStorage.setItem("mood_streak", JSON.stringify(fresh));
    return fresh;
  }