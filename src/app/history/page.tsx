"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { motion } from "framer-motion";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatDayOfWeek(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function isToday(dateStr: string): boolean {
  return dateStr === new Date().toISOString().slice(0, 10);
}

// ── Face SVG ──────────────────────────────────────────────────────────────────

function MiniHistoryFace({
  mood,
  size = 36,
}: {
  mood: "happy" | "sad" | "neutral";
  size?: number;
}) {
  if (mood === "neutral") {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="46" fill="#2a2a2a" />
        <circle cx="44" cy="52" r="5" fill="#444" />
        <circle cx="76" cy="52" r="5" fill="#444" />
        <line
          x1="46" y1="74" x2="74" y2="74"
          stroke="#444" strokeWidth="3.5" strokeLinecap="round"
        />
      </svg>
    );
  }

  if (mood === "happy") {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="46" fill="#FFCA5C" />
        <circle cx="44" cy="52" r="6.5" fill="#2d1500" />
        <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.45" />
        <circle cx="76" cy="52" r="6.5" fill="#2d1500" />
        <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.45" />
        <path
          d="M 46 72 Q 60 84 74 72"
          fill="none" stroke="#2d1500" strokeWidth="3.8" strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="46" fill="#B8CDE8" />
      <circle cx="44" cy="52" r="6.5" fill="#2d3a50" />
      <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.4" />
      <circle cx="76" cy="52" r="6.5" fill="#2d3a50" />
      <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.4" />
      <path
        d="M 46 78 Q 60 66 74 78"
        fill="none" stroke="#2d3a50" strokeWidth="3.8" strokeLinecap="round"
      />
    </svg>
  );
}

// ── Mini bar ──────────────────────────────────────────────────────────────────

function TinyBar({ happyPct, sadPct }: { happyPct: number; sadPct: number }) {
  return (
    <div style={{
      width: "100%",
      height: "2px",
      borderRadius: "2px",
      background: "#1a1a1a",
      overflow: "hidden",
      display: "flex",
    }}>
      <motion.div
        style={{ height: "100%", background: "#4dff91", borderRadius: "2px 0 0 2px" }}
        initial={{ width: 0 }}
        animate={{ width: `${happyPct}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
      <motion.div
        style={{ height: "100%", background: "#90A4C8" }}
        initial={{ width: 0 }}
        animate={{ width: `${sadPct}%` }}
        transition={{ duration: 0.6, delay: 0.05, ease: "easeOut" }}
      />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function HistoryPage() {
  const history = useQuery(api.moods.getHistory);

  const totalVotesAllTime = history
    ? history.reduce((sum, d) => sum + d.totalCount, 0)
    : 0;

  const daysWithVotes = history
    ? history.filter((d) => d.totalCount > 0).length
    : 0;

  const happiestDay = history
    ? history
        .filter((d) => d.totalCount >= 3)
        .sort((a, b) => b.happyCount / (b.totalCount || 1) - a.happyCount / (a.totalCount || 1))[0]
    : null;

  return (
    <div className="history-wrapper">

      {/* Header */}
      <motion.div
        className="history-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link href="/" className="history-back">← back</Link>
        <h1 className="history-title">30 day history</h1>
        <p className="history-subtitle">
          how the world has been feeling
        </p>
      </motion.div>

      {/* Summary strip */}
      {history && daysWithVotes > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{
            display: "flex",
            gap: "2rem",
            flexWrap: "wrap",
          }}
        >
          <div className="history-stat">
            <span className="history-stat-value">
              {totalVotesAllTime.toLocaleString()}
            </span>
            <span className="history-stat-label">total votes</span>
          </div>
          <div className="history-stat">
            <span className="history-stat-value">{daysWithVotes}</span>
            <span className="history-stat-label">days tracked</span>
          </div>
          {happiestDay && (
            <div className="history-stat">
              <span className="history-stat-value">
                {Math.round((happiestDay.happyCount / happiestDay.totalCount) * 100)}%
              </span>
              <span className="history-stat-label">happiest day</span>
            </div>
          )}
        </motion.div>
      )}

      {/* Grid */}
      {!history ? (
        /* Loading skeleton */
        <div className="history-grid">
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} className="history-day empty">
              <div className="history-day-date">···</div>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#1a1a1a" }} />
              <div style={{ width: "60%", height: 6, borderRadius: 3, background: "#1a1a1a" }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="history-grid">
          {history.map((day, i) => {
            const hasVotes = day.totalCount > 0;
            const mood: "happy" | "sad" | "neutral" = !hasVotes
              ? "neutral"
              : day.happyCount >= day.sadCount
              ? "happy"
              : "sad";

            const happyPct = hasVotes
              ? Math.round((day.happyCount / day.totalCount) * 100)
              : 0;
            const sadPct = hasVotes ? 100 - happyPct : 0;
            const today = isToday(day.date);

            return (
              <motion.div
                key={day.date}
                className={`history-day${!hasVotes ? " empty" : ""}${today ? " today" : ""}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.015 }}
              >
                <div className="history-day-date">
                  {formatDayOfWeek(day.date)}
                </div>
                <div className="history-day-date" style={{ marginTop: "-0.2rem", opacity: 0.6 }}>
                  {formatDate(day.date)}
                </div>

                {hasVotes ? (
                  <>
                    <MiniHistoryFace mood={mood} size={38} />
                    <div className="history-day-pct">{happyPct}%</div>
                    <TinyBar happyPct={happyPct} sadPct={sadPct} />
                    <div className="history-day-total">
                      {day.totalCount.toLocaleString()} vote{day.totalCount !== 1 ? "s" : ""}
                    </div>
                  </>
                ) : (
                  <>
                    <MiniHistoryFace mood="neutral" size={38} />
                    <div className="history-day-empty">—</div>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Footer nudge */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        style={{ textAlign: "center", paddingBottom: "2rem" }}
      >
        <Link href="/" style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.65rem",
          color: "#555",
          letterSpacing: "0.1em",
          textDecoration: "none",
          transition: "color 0.2s",
        }}>
          vote today →
        </Link>
      </motion.div>

    </div>
  );
}
