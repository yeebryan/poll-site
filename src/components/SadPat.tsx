"use client";

import { useEffect, useRef } from "react";

interface Props {
  trigger: boolean;
  facePos?: { cx: number; cy: number } | null;
  onComplete?: () => void;
}

export default function SadPat({ trigger, facePos, onComplete }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!trigger) return;
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    // Use passed position — captured before buttons animated away
    const cx = facePos?.cx ?? window.innerWidth / 2;
    const cy = facePos?.cy ?? window.innerHeight / 2 - 50;

    // ── Hand ──
    const hand = document.createElement("div");
    hand.textContent = "🤚";
    hand.style.cssText = `
      position: fixed;
      font-size: 2.8rem;
      top: ${cy - 50}px;
      left: ${cx}px;
      transform: translateX(-50%) rotate(15deg) scale(0.85);
      opacity: 0;
      pointer-events: none;
      z-index: 9999;
    `;
    container.appendChild(hand);

    // ── Ripple rings ──
    const rippleColors = ["#90C0E8", "#C8DCF4", "#E0EEFF"];
    const ripples: HTMLDivElement[] = [];
    rippleColors.forEach((color) => {
      const r = document.createElement("div");
      r.style.cssText = `
        position: fixed;
        width: 110px;
        height: 110px;
        border-radius: 50%;
        border: 1.5px solid ${color};
        top: ${cy - 20}px;
        left: ${cx - 55}px;
        transform: scale(0);
        opacity: 0;
        pointer-events: none;
        z-index: 9998;
      `;
      container.appendChild(r);
      ripples.push(r);
    });

    // ── Hearts ──
    const heartEmojis = ["🤍", "💙", "🤍"];
    const heartOffsets = [-45, 25, -10];
    const hearts: HTMLDivElement[] = [];
    heartEmojis.forEach((emoji, i) => {
      const h = document.createElement("div");
      h.textContent = emoji;
      h.style.cssText = `
        position: fixed;
        font-size: ${1.0 + i * 0.12}rem;
        top: ${cy + 10}px;
        left: ${cx + heartOffsets[i]}px;
        transform: translateX(-50%) scale(0.5);
        opacity: 0;
        pointer-events: none;
        z-index: 9999;
      `;
      container.appendChild(h);
      hearts.push(h);
    });

    // ── Sequence ──

    // Approach
    hand.getBoundingClientRect();
    hand.style.transition = "all 0.28s cubic-bezier(0.34, 1.2, 0.64, 1)";
    hand.style.opacity = "1";
    hand.style.top = `${cy - 4}px`;
    hand.style.transform = "translateX(-50%) rotate(8deg) scale(1)";

    // Pat 1
    setTimeout(() => {
      hand.style.transition = "all 0.12s ease-out";
      hand.style.top = `${cy + 10}px`;
      hand.style.transform = "translateX(-50%) rotate(4deg) scale(1.04)";
    }, 300);
    setTimeout(() => {
      hand.style.transition = "all 0.18s ease-out";
      hand.style.top = `${cy - 4}px`;
      hand.style.transform = "translateX(-50%) rotate(8deg) scale(1)";
    }, 430);

    // Pat 2
    setTimeout(() => {
      hand.style.transition = "all 0.12s ease-out";
      hand.style.top = `${cy + 10}px`;
      hand.style.transform = "translateX(-50%) rotate(4deg) scale(1.04)";
    }, 620);
    setTimeout(() => {
      hand.style.transition = "all 0.18s ease-out";
      hand.style.top = `${cy - 4}px`;
      hand.style.transform = "translateX(-50%) rotate(8deg) scale(1)";
    }, 750);

    // Linger
    setTimeout(() => {
      hand.style.transition = "all 0.15s ease-out";
      hand.style.top = `${cy + 4}px`;
      hand.style.transform = "translateX(-50%) rotate(5deg) scale(1)";
    }, 900);

    // Ripples
    setTimeout(() => {
      ripples.forEach((r, i) => {
        setTimeout(() => {
          r.getBoundingClientRect();
          r.style.transition = "transform 1.2s ease-out, opacity 1.2s ease-out";
          r.style.transform = "scale(2.2)";
          r.style.opacity = "0";
        }, i * 200);
      });
    }, 430);

    // Hearts
    setTimeout(() => {
      hearts.forEach((h, i) => {
        setTimeout(() => {
          h.getBoundingClientRect();
          h.style.transition = "all 1.6s cubic-bezier(0.2, 0.8, 0.3, 1)";
          h.style.opacity = "1";
          h.style.transform = `translateX(-50%) translateY(-65px) scale(1)`;
          setTimeout(() => {
            h.style.transition = "opacity 0.7s ease-out";
            h.style.opacity = "0";
          }, 900);
        }, i * 160);
      });
    }, 880);

    // Hand lifts away
    setTimeout(() => {
      hand.style.transition = "all 0.55s ease-in";
      hand.style.top = `${cy - 55}px`;
      hand.style.transform = "translateX(-50%) rotate(18deg) scale(0.7)";
      hand.style.opacity = "0";
    }, 1200);

    // Cleanup
    setTimeout(() => {
      container.innerHTML = "";
      onComplete?.();
    }, 2400);

  }, [trigger]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100%", height: "100%",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}