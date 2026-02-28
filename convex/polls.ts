import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("polls")
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { pollId: v.id("polls") },
  handler: async (ctx, { pollId }) => {
    return await ctx.db.get(pollId);
  },
});

export const getResults = query({
  args: { pollId: v.optional(v.id("polls")) },
  handler: async (ctx, { pollId }) => {
    if (!pollId) return null;

    const poll = await ctx.db.get(pollId);
    if (!poll) return null;

    const votes = await ctx.db
      .query("votes")
      .withIndex("by_poll", (q) => q.eq("pollId", pollId))
      .collect();

    const tally = new Array(poll.options.length).fill(0);
    for (const vote of votes) {
      tally[vote.optionIndex] = (tally[vote.optionIndex] || 0) + 1;
    }

    return { poll, tally, totalVotes: votes.length };
  },
});

export const create = mutation({
  args: {
    question: v.string(),
    options: v.array(v.string()),
    endsAt: v.optional(v.number()),
  },
  handler: async (ctx, { question, options, endsAt }) => {
    if (question.trim().length < 3 || question.length > 300) {
      throw new Error("Question must be 3–300 characters.");
    }
    if (options.length < 2 || options.length > 8) {
      throw new Error("Provide 2–8 options.");
    }

    return await ctx.db.insert("polls", {
      question: question.trim(),
      options: options.map((o) => o.trim()),
      createdAt: Date.now(),
      endsAt,
      isActive: true,
    });
  },
});


// phase 4

export const vote = mutation({
    args: {
      pollId: v.id("polls"),
      optionIndex: v.number(),
      voterFingerprint: v.string(),
    },
    handler: async (ctx, { pollId, optionIndex, voterFingerprint }) => {
      const poll = await ctx.db.get(pollId);
      if (!poll || !poll.isActive) throw new Error("Poll not found or closed.");
      if (optionIndex < 0 || optionIndex >= poll.options.length) {
        throw new Error("Invalid option.");
      }
  
      const existing = await ctx.db
        .query("votes")
        .withIndex("by_fingerprint_and_poll", (q) =>
          q.eq("voterFingerprint", voterFingerprint).eq("pollId", pollId)
        )
        .first();
  
      if (existing) throw new Error("You have already voted on this poll.");
  
      await ctx.db.insert("votes", {
        pollId,
        optionIndex,
        voterFingerprint,
        createdAt: Date.now(),
      });
    },
  });