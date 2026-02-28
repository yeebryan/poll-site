import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  polls: defineTable({
    question: v.string(),
    options: v.array(v.string()),
    createdAt: v.number(),
    endsAt: v.optional(v.number()),
    isActive: v.boolean(),
  }),

  votes: defineTable({
    pollId: v.id("polls"),
    optionIndex: v.number(),
    // We store a fingerprint (hashed IP + userAgent) instead of raw IP
    voterFingerprint: v.string(),
    createdAt: v.number(),
  })
    .index("by_poll", ["pollId"])
    .index("by_fingerprint_and_poll", ["voterFingerprint", "pollId"]),

  comments: defineTable({
    pollId: v.id("polls"),
    displayName: v.string(),   // visitor-provided nickname
    content: v.string(),
    // Store hashed fingerprint for rate limiting, not raw IP
    authorFingerprint: v.string(),
    createdAt: v.number(),
    isFlagged: v.boolean(),
  })
    .index("by_poll", ["pollId"])
    .index("by_fingerprint", ["authorFingerprint"]),
});
