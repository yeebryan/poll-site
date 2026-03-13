"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useState } from "react";
import { getVisitorFingerprint } from "@/lib/fingerprint";
import MoodFace from "@/components/MoodFace";
import ParticleBurst from "@/components/ParticleBurst";
import { motion, AnimatePresence } from "framer-motion";
import { getStreak, updateStreak, type StreakData } from "@/lib/streak";

// ── Miniface ─────────────────────────────────────────────────────────────────
// Small inline face for confession screen emotional continuity.
// opacity: 1 on the wrapper animate — do NOT reduce; it desaturates the colour.
function Miniface({ mood }: { mood: "happy" | "sad" }) {
  return (
    <div className="confession-face">
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        {mood === "happy" ? (
          <>
            <circle cx="60" cy="60" r="46" fill="#FFCA5C" />
            <circle cx="44" cy="52" r="6.5" fill="#2d1500" />
            <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.45" />
            <circle cx="76" cy="52" r="6.5" fill="#2d1500" />
            <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.45" />
            <path d="M 46 72 Q 60 84 74 72" fill="none" stroke="#2d1500" strokeWidth="3.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="60" cy="60" r="46" fill="#B8CDE8" />
            <circle cx="44" cy="52" r="6.5" fill="#2d3a50" />
            <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.4" />
            <circle cx="76" cy="52" r="6.5" fill="#2d3a50" />
            <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.4" />
            <path d="M 46 78 Q 60 66 74 78" fill="none" stroke="#2d3a50" strokeWidth="3.8" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

// ── HomePage ──────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [fingerprint, setFingerprint]               = useState("");
  const [voted, setVoted]                           = useState<"happy" | "sad" | null>(null);
  const [error, setError]                           = useState("");
  const [isVoting, setIsVoting]                     = useState(false);
  const [confession, setConfession]                 = useState("");
  const [showConfessionInput, setShowConfessionInput] = useState(false);
  const [pendingMood, setPendingMood]               = useState<"happy" | "sad" | null>(null);
  const [burstTrigger, setBurstTrigger]             = useState(false);
  const [selectedMood, setSelectedMood]             = useState<"happy" | "sad" | null>(null);
  const [streak, setStreak]                         = useState<StreakData | null>(null);
  const [showDetails, setShowDetails]               = useState(false);

  const results          = useQuery(api.moods.getTodayResults);
  const myVote           = useQuery(
    api.moods.getMyVote,
    fingerprint ? { voterFingerprint: fingerprint } : "skip"
  );
  const randomConfession = useQuery(
    api.moods.getRandomConfession,
    voted ? { mood: voted } : "skip"
  );
  const voteMutation = useMutation(api.moods.vote);

  useEffect(() => {
    getVisitorFingerprint().then(setFingerprint);
    setStreak(getStreak());
  }, []);

  useEffect(() => {
    if (myVote) {
      setVoted(myVote);
      setSelectedMood(null);
    }
  }, [myVote]);

  // ── Vote handler ────────────────────────────────────────────────────────────
  async function handleVote(mood: "happy" | "sad") {
    if (voted || isVoting || !fingerprint) return;
    setSelectedMood(mood);
    setBurstTrigger(false);
    setTimeout(() => setBurstTrigger(true), 10);
    // 1400ms — particle burst fully clears before confession screen fades in
    setTimeout(() => {
      setPendingMood(mood);
      setShowConfessionInput(true);
    }, 1400);
  }

  async function submitVote() {
    if (!pendingMood || isVoting || !fingerprint) return;
    setIsVoting(true);
    setError("");
    try {
      await voteMutation({
        mood: pendingMood,
        voterFingerprint: fingerprint,
        confession: confession.trim() || undefined,
      });
      setVoted(pendingMood);
      setShowConfessionInput(false);
      setStreak(updateStreak());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setIsVoting(false);
    }
  }

  async function skipConfession() {
    if (!pendingMood || isVoting || !fingerprint) return;
    setIsVoting(true);
    setError("");
    try {
      await voteMutation({
        mood: pendingMood,
        voterFingerprint: fingerprint,
        confession: undefined,
      });
      setVoted(pendingMood);
      setShowConfessionInput(false);
      setStreak(updateStreak());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setIsVoting(false);
    }
  }

  // ── Native share sheet (iOS Safari) ─────────────────────────────────────────
  async function handleShare() {
    const text = results
      ? `${results.happyPct}% of the world is feeling happy right now. Are you?`
      : "How are you feeling today?";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Happy?", text, url: window.location.href });
      } else {
        // Fallback: copy URL to clipboard
        await navigator.clipboard.writeText(window.location.href);
        // Brief visual feedback handled via state below
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User dismissed or browser unsupported — fail silently
    }
  }

  const [copied, setCopied] = useState(false);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const hasVoted = voted !== null;

  // Confession is valid if empty (skip path) or meets minimum length
  const confessionTrimmed   = confession.trim();
  const confessionIsEmpty   = confessionTrimmed.length === 0;
  const confessionTooShort  = !confessionIsEmpty && confessionTrimmed.length < 12;
  const canSubmitConfession = !confessionTooShort;

  function getContextualCopy() {
    if (!results) return null;
    const hour = new Date().getUTCHours();
    if (hour >= 22)              return "Today is almost over. How did it treat you?";
    if (results.happyPct >= 70)  return "The world is in good spirits today.";
    if (results.sadPct  >= 70)   return "The world is having a tough day. But tough days end.";
    return null;
  }

  const contextualCopy = hasVoted ? getContextualCopy() : null;
  const globalMood     = results ? (results.happyPct >= 50 ? "happy" : "sad") : null;

  // ── x-offset values for face centring animation ──────────────────────────
  // Selected face slides inward to horizontal centre; rejected slides away.
  // Tweak these numbers if faces sit off-centre on your device.
  const HAPPY_SELECT_X =  80;   // happy moves right toward centre
  const SAD_SELECT_X   = -80;   // sad moves left toward centre
  const REJECT_OFFSET  =  20;   // rejected face nudges outward slightly

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="mood-wrapper">

      {/* ── Particle burst — fixed so it covers full screen ── */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 50 }}>
        <ParticleBurst trigger={burstTrigger} mood={selectedMood} />
      </div>

      {/* ══════════════════════════════════════════════════════
          PRE-VOTE — Face buttons + question
      ══════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {!hasVoted && !showConfessionInput && (
          <motion.div
            className="mood-buttons"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeIn" }}
          >

            {/* ── Happy button ── */}
            <motion.button
              className="face-btn"
              onClick={() => handleVote("happy")}
              disabled={isVoting}
              aria-label="I'm feeling happy today"
              animate={
                selectedMood
                  ? {
                      opacity: selectedMood === "sad" ? 0 : 1,
                      scale:   selectedMood === "happy" ? 1.45 : 0.7,
                      x:       selectedMood === "happy" ? HAPPY_SELECT_X : -REJECT_OFFSET,
                      filter:  selectedMood === "sad" ? "blur(4px)" : "blur(0px)",
                    }
                  : { scale: [1, 1.03, 1], x: 0 }
              }
              transition={
                selectedMood === "happy"
                  ? { type: "spring", stiffness: 300, damping: 12 }
                  : selectedMood === "sad"
                  ? { duration: 0.35, ease: "easeOut" }
                  : { duration: 3, repeat: Infinity, ease: "easeInOut" }
              }
              whileTap={!selectedMood ? { scale: 0.88 } : {}}
              whileHover={!selectedMood ? { scale: 1.08, y: -4 } : {}}
            >
              <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
                <circle cx="60" cy="60" r="46" fill="#FFCA5C" />
                <circle cx="44" cy="52" r="6.5" fill="#2d1500" />
                <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.45" />
                <circle cx="76" cy="52" r="6.5" fill="#2d1500" />
                <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.45" />
                <path d="M 46 72 Q 60 84 74 72" fill="none" stroke="#2d1500" strokeWidth="3.8" strokeLinecap="round" />
              </svg>
            </motion.button>

            {/* ── Sad button ── */}
            <motion.button
              className="face-btn"
              onClick={() => handleVote("sad")}
              disabled={isVoting}
              aria-label="I'm feeling sad today"
              animate={
                selectedMood
                  ? {
                      opacity: selectedMood === "happy" ? 0 : 1,
                      scale:   selectedMood === "sad" ? 1.45 : 0.7,
                      x:       selectedMood === "sad" ? SAD_SELECT_X : REJECT_OFFSET,
                      filter:  selectedMood === "happy" ? "blur(4px)" : "blur(0px)",
                    }
                  : { scale: [1, 1.03, 1], x: 0 }
              }
              transition={
                selectedMood === "sad"
                  ? { type: "spring", stiffness: 300, damping: 12 }
                  : selectedMood === "happy"
                  ? { duration: 0.35, ease: "easeOut" }
                  : { duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }
              }
              whileTap={!selectedMood ? { scale: 0.88 } : {}}
              whileHover={!selectedMood ? { scale: 1.08, y: -4 } : {}}
            >
              <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
                <circle cx="60" cy="60" r="46" fill="#B8CDE8" />
                <circle cx="44" cy="52" r="6.5" fill="#2d3a50" />
                <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.4" />
                <circle cx="76" cy="52" r="6.5" fill="#2d3a50" />
                <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.4" />
                <path d="M 46 78 Q 60 66 74 78" fill="none" stroke="#2d3a50" strokeWidth="3.8" strokeLinecap="round" />
              </svg>
            </motion.button>

          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Question — exits fast, easeIn so it feels pulled away ── */}
      <AnimatePresence>
        {!hasVoted && !showConfessionInput && (
          <motion.div
            className="mood-question-block"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeIn" }}
          >
            <h1 className="mood-question">Are You Happy Today?</h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════
          CONFESSION SCREEN
          position: absolute; inset: 0 — centres inside mood-wrapper
          which is position: relative
      ══════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showConfessionInput && pendingMood && (
          <motion.div
            className="confession-screen"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 }}
          >
            {/* Ghost face — opacity: 1 preserves correct SVG colours */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Miniface mood={pendingMood} />
            </motion.div>

            <div className="confession-input-wrapper">
              <motion.p
                className="confession-prompt"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                anything on your mind?
              </motion.p>

              <motion.input
                type="text"
                className="confession-input"
                value={confession}
                onChange={(e) => setConfession(e.target.value.slice(0, 80))}
                placeholder="it's just between us..."
                maxLength={80}
                autoFocus
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              />

              {/* Char count + min-length hint */}
              <motion.div
                className="confession-char-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                <span className="confession-char-count">{confession.length} / 80</span>
                <AnimatePresence>
                  {confessionTooShort && (
                    <motion.span
                      className="confession-min-hint"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      keep going…
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>

              <motion.div
                className="confession-actions"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
              >
                {/* Submit: muted when empty/too short, bright when valid */}
                <button
                  className={`confession-submit-btn${canSubmitConfession && !confessionIsEmpty ? " has-text" : ""}`}
                  onClick={submitVote}
                  disabled={isVoting || confessionTooShort}
                >
                  {isVoting ? "sending…" : confessionIsEmpty ? "share it" : "share it"}
                </button>

                <button
                  className="confession-skip-btn"
                  onClick={skipConfession}
                  disabled={isVoting}
                >
                  keep it to myself
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════
          POST-VOTE — Big face + "You are not alone."
          delay: 0.3 ensures confession screen has exited before
          this entrance begins — prevents face overlapping text
      ══════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {hasVoted && !showConfessionInput && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
              maxWidth: 480,
            }}
          >
            {/* Big face */}
            <MoodFace state={voted} globalMood={globalMood} />

            {/* Text content below face */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{ textAlign: "center", marginTop: "1.6rem", width: "100%" }}
            >
              <span className="not-alone-main">You are not alone.</span>

              {results && (
                <span className="not-alone-sub">
                  <span>
                    {results.totalCount === 1
                      ? "1 person is"
                      : `${results.totalCount.toLocaleString()} people are`}
                  </span>{" "}
                  with you right now
                </span>
              )}
            </motion.div>

            {/* Streak */}
            {streak && streak.count > 0 && (
              <motion.p
                className="streak-line"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                {streak.count === 1
                  ? "🌱 day 1 — come back tomorrow"
                  : `🔥 ${streak.count} day streak`}
              </motion.p>
            )}

            {/* Share button — native share sheet with clipboard fallback */}
            <motion.button
              className="share-btn"
              onClick={handleShare}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              {copied ? "link copied ✓" : "share today's mood →"}
            </motion.button>

            {/* See more toggle */}
            <motion.button
              className="see-more-btn"
              onClick={() => setShowDetails((v) => !v)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0 }}
            >
              {showDetails ? "less" : "see more"}
              <span className={`see-more-chevron ${showDetails ? "open" : ""}`}>↓</span>
            </motion.button>

            {/* Details panel — bar chart + confession card + contextual copy */}
            <div
              className={`details-panel ${showDetails ? "open" : ""}`}
              style={{ width: "100%" }}
            >
              <div className="details-inner">
                {results && (
                  <>
                    <div className="bar-row">
                      <span className="bar-label">Happy</span>
                      <div className="bar-track">
                        <motion.div
                          className="bar-fill-happy"
                          initial={{ width: 0 }}
                          animate={{ width: showDetails ? `${results.happyPct}%` : 0 }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                        />
                      </div>
                      <span className="bar-pct">{results.happyPct}%</span>
                    </div>

                    <div className="bar-row">
                      <span className="bar-label">Sad</span>
                      <div className="bar-track">
                        <motion.div
                          className="bar-fill-sad"
                          initial={{ width: 0 }}
                          animate={{ width: showDetails ? `${results.sadPct}%` : 0 }}
                          transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                        />
                      </div>
                      <span className="bar-pct">{results.sadPct}%</span>
                    </div>
                  </>
                )}

                {randomConfession && (
                  <div className="confession-card">
                    <p className="confession-from">
                      someone who also felt {voted} today said
                    </p>
                    <p className="confession-card-text">"{randomConfession}"</p>
                  </div>
                )}

                {contextualCopy && (
                  <p className="details-contextual">{contextualCopy}</p>
                )}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="mood-error">{error}</p>}
    </div>
  );
}
