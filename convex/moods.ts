import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

function getTodayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

function stripHtml(str: string): string {
  return str.replace(/<[^>]*>/g, "").replace(/&[a-z]+;/gi, " ").trim();
}

export const getTodayResults = query({
  args: {},
  handler: async (ctx) => {
    const today = getTodayUTC();
    const votes = await ctx.db
      .query("moods")
      .withIndex("by_date", (q) => q.eq("date", today))
      .collect();

    const happyCount = votes.filter((v) => v.mood === "happy").length;
    const sadCount = votes.filter((v) => v.mood === "sad").length;
    const totalCount = votes.length;

    return {
      date: today,
      happyCount,
      sadCount,
      totalCount,
      happyPct: totalCount > 0 ? Math.round((happyCount / totalCount) * 100) : 0,
      sadPct: totalCount > 0 ? Math.round((sadCount / totalCount) * 100) : 0,
    };
  },
});

export const getMyVote = query({
  args: { voterFingerprint: v.string() },
  handler: async (ctx, { voterFingerprint }) => {
    const today = getTodayUTC();
    const existing = await ctx.db
      .query("moods")
      .withIndex("by_fingerprint_and_date", (q) =>
        q.eq("voterFingerprint", voterFingerprint).eq("date", today)
      )
      .first();
    return existing ? existing.mood : null;
  },
});

export const vote = mutation({
  args: {
    mood: v.union(v.literal("happy"), v.literal("sad")),
    voterFingerprint: v.string(),
    confession: v.optional(v.string()),
  },
  handler: async (ctx, { mood, voterFingerprint, confession }) => {
    const today = getTodayUTC();

    const existing = await ctx.db
      .query("moods")
      .withIndex("by_fingerprint_and_date", (q) =>
        q.eq("voterFingerprint", voterFingerprint).eq("date", today)
      )
      .first();

    if (existing) throw new Error("You have already voted today.");

    const cleanConfession = confession
      ? stripHtml(confession).slice(0, 80)
      : undefined;

    await ctx.db.insert("moods", {
      mood,
      voterFingerprint,
      date: today,
      createdAt: Date.now(),
      confession: cleanConfession,
    });
  },
});

export const getRandomConfession = query({
  args: {
    mood: v.union(v.literal("happy"), v.literal("sad")),
  },
  handler: async (ctx, { mood }) => {
    const today = getTodayUTC();

    const votes = await ctx.db
      .query("moods")
      .withIndex("by_date", (q) => q.eq("date", today))
      .filter((q) => q.eq(q.field("mood"), mood))
      .collect();

    const withConfessions = votes.filter((v) => v.confession);
    if (withConfessions.length === 0) return null;

    const random = withConfessions[
      Math.floor(Math.random() * withConfessions.length)
    ];

    return random.confession;
  },
});

export const getHistory = query({
  args: {},
  handler: async (ctx) => {
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setUTCDate(date.getUTCDate() - i);
      days.push(date.toISOString().slice(0, 10));
    }

    const results = await Promise.all(
      days.map(async (date) => {
        const votes = await ctx.db
          .query("moods")
          .withIndex("by_date", (q) => q.eq("date", date))
          .collect();

        const happyCount = votes.filter((v) => v.mood === "happy").length;
        const sadCount = votes.filter((v) => v.mood === "sad").length;

        return {
          date,
          happyCount,
          sadCount,
          totalCount: votes.length,
        };
      })
    );

    return results;
  },
});