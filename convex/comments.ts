import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const MAX_COMMENT_LENGTH = 500;
const MAX_NAME_LENGTH = 50;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

function stripHtml(str: string): string {
  return str.replace(/<[^>]*>/g, "").replace(/&[a-z]+;/gi, " ").trim();
}

export const list = query({
  args: { pollId: v.id("polls") },
  handler: async (ctx, { pollId }) => {
    return await ctx.db
      .query("comments")
      .withIndex("by_poll", (q) => q.eq("pollId", pollId))
      .filter((q) => q.eq(q.field("isFlagged"), false))
      .order("desc")
      .take(100);
  },
});

export const post = mutation({
  args: {
    pollId: v.id("polls"),
    displayName: v.string(),
    content: v.string(),
    authorFingerprint: v.string(),
  },
  handler: async (ctx, { pollId, displayName, content, authorFingerprint }) => {
    const cleanName = stripHtml(displayName);
    const cleanContent = stripHtml(content);

    if (cleanName.length === 0 || cleanName.length > MAX_NAME_LENGTH) {
      throw new Error(`Name must be 1–${MAX_NAME_LENGTH} characters.`);
    }
    if (cleanContent.length === 0 || cleanContent.length > MAX_COMMENT_LENGTH) {
      throw new Error(`Comment must be 1–${MAX_COMMENT_LENGTH} characters.`);
    }

    const poll = await ctx.db.get(pollId);
    if (!poll) throw new Error("Poll not found.");

    const since = Date.now() - RATE_LIMIT_WINDOW_MS;
    const recentComments = await ctx.db
      .query("comments")
      .withIndex("by_fingerprint", (q) =>
        q.eq("authorFingerprint", authorFingerprint)
      )
      .filter((q) => q.gte(q.field("createdAt"), since))
      .collect();

    if (recentComments.length >= RATE_LIMIT_MAX) {
      throw new Error("You are posting too fast. Please wait a moment.");
    }

    await ctx.db.insert("comments", {
      pollId,
      displayName: cleanName,
      content: cleanContent,
      authorFingerprint,
      createdAt: Date.now(),
      isFlagged: false,
    });
  },
});

export const flag = mutation({
  args: { commentId: v.id("comments") },
  handler: async (ctx, { commentId }) => {
    await ctx.db.patch(commentId, { isFlagged: true });
  },
});