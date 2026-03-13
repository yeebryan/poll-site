import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  moods: defineTable({
    mood: v.union(v.literal("happy"), v.literal("sad")),
    voterFingerprint: v.string(),
    date: v.string(),
    createdAt: v.number(),
    confession: v.optional(v.string()),
  })
    .index("by_date", ["date"])
    .index("by_fingerprint_and_date", ["voterFingerprint", "date"]),

  dailySummary: defineTable({
    date: v.string(),
    happyCount: v.number(),
    sadCount: v.number(),
    totalCount: v.number(),
  })
    .index("by_date", ["date"]),
});