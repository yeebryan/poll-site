"use client";

import { motion, AnimatePresence } from "framer-motion";

interface Props {
  state: "happy" | "sad" | null;
  globalMood?: "happy" | "sad" | null;
  comforted?: boolean;
}

export default function MoodFace({ state, globalMood, comforted }: Props) {
  return (
    <div className="mood-face-wrapper">
      <AnimatePresence mode="wait">

        {/* ── HAPPY ── */}
        {state === "happy" && (
          <motion.div
            key="happy"
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <motion.svg
              width="160" height="160"
              viewBox="0 0 120 120"
              overflow="visible"
              animate={{
                y: [0, -10, 0],
                scale: [1, 1.02, 1],
                rotate: [-0.6, 0.6, -0.6],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <circle cx="60" cy="60" r="46" fill="#FFCA5C"/>
              <circle cx="44" cy="52" r="6.5" fill="#2d1500"/>
              <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.45"/>
              <circle cx="76" cy="52" r="6.5" fill="#2d1500"/>
              <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.45"/>
              <motion.path
                d="M 46 72 Q 60 84 74 72"
                fill="none" stroke="#2d1500" strokeWidth="3.8"
                strokeLinecap="round"
                animate={{ scaleX: [1, 1.06, 1] }}
                style={{ transformOrigin: "60px 72px" }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.svg>
          </motion.div>
        )}

        {/* ── SAD ── */}
        {state === "sad" && (
          <motion.div
            key="sad"
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <motion.svg
              width="160" height="160"
              viewBox="0 0 120 120"
              overflow="visible"
              animate={{
                y: [0, -5, 0],
                rotate: [0.5, -0.5, 0.5],
                scale: [1, 1.015, 1],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              {/* Face — warms when comforted */}
              <motion.circle
                cx="60" cy="60" r="46"
                animate={{ fill: comforted ? "#C8DCF4" : "#B8CDE8" }}
                transition={{ duration: 0.8 }}
              />

              <circle cx="44" cy="52" r="6.5" fill="#2d3a50"/>
              <circle cx="46.2" cy="49.8" r="1.6" fill="white" opacity="0.4"/>
              <circle cx="76" cy="52" r="6.5" fill="#2d3a50"/>
              <circle cx="78.2" cy="49.8" r="1.6" fill="white" opacity="0.4"/>

              {/* Frown — fades out when comforted */}
              <motion.path
                d="M 46 78 Q 60 66 74 78"
                fill="none" stroke="#2d3a50" strokeWidth="3.8"
                strokeLinecap="round"
                animate={{ opacity: comforted ? 0 : 1 }}
                transition={{ duration: 0.4 }}
              />

              {/* Grin — fades in when comforted */}
              <motion.path
                d="M 46 75 Q 60 82 74 75"
                fill="none" stroke="#2d3a50" strokeWidth="3.8"
                strokeLinecap="round"
                animate={{ opacity: comforted ? 1 : 0 }}
                transition={{ duration: 0.4 }}
              />
            </motion.svg>
          </motion.div>
        )}

      </AnimatePresence>

      {state && globalMood && (
        <motion.p
          className="mood-face-caption"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {globalMood === "happy"
            ? "The world is feeling happy today"
            : "The world is feeling sad today"}
        </motion.p>
      )}
    </div>
  );
}