"use client";

import { useEffect, useRef } from "react";

interface Props {
  trigger: boolean;
  mood: "happy" | "sad" | null;
}

const COLORS = [
  '#FFCA5C', '#FFE066', '#FF9F40',
  '#fff', '#e8ff47', '#ffd700',
  '#ff6b6b', '#ff9f7a'
];

const SAD_EMOJIS = ["🤍", "💙"];

class Spark {
  x: number; y: number;
  vx: number; vy: number;
  alpha: number; decay: number;
  radius: number; gravity: number;
  color: string;
  trail: { x: number; y: number }[];

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    this.color = color;
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.alpha = 1;
    this.decay = 0.012 + Math.random() * 0.015;
    this.radius = 2 + Math.random() * 2.5;
    this.gravity = 0.08;
    this.trail = [];
  }

  update() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 6) this.trail.shift();
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.98;
    this.alpha -= this.decay;
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (let i = 0; i < this.trail.length; i++) {
      const t = this.trail[i];
      const a = (i / this.trail.length) * this.alpha * 0.4;
      ctx.beginPath();
      ctx.arc(t.x, t.y, this.radius * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = a;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  isDead() { return this.alpha <= 0; }
}

export default function ParticleBurst({ trigger, mood }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heartsRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Spark[]>([]);
  const animatingRef = useRef(false);

  function explode(x: number, y: number) {
    const count = 60 + Math.floor(Math.random() * 40);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const color2 = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < count; i++) {
      particlesRef.current.push(
        new Spark(x, y, Math.random() > 0.5 ? color : color2)
      );
    }
  }

  function animateFireworks() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particlesRef.current = particlesRef.current.filter(p => !p.isDead());
    particlesRef.current.forEach(p => { p.update(); p.draw(ctx); });

    if (particlesRef.current.length > 0) {
      requestAnimationFrame(animateFireworks);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animatingRef.current = false;
    }
  }

  function burstHappy() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    explode(cx, cy);
    setTimeout(() => explode(
      cx - 80 + Math.random() * 160,
      cy - 60 + Math.random() * 120
    ), 120);
    setTimeout(() => explode(
      cx - 80 + Math.random() * 160,
      cy - 60 + Math.random() * 120
    ), 260);

    if (!animatingRef.current) {
      animatingRef.current = true;
      animateFireworks();
    }
  }

  function burstSad() {
    const container = heartsRef.current;
    if (!container) return;

    const count = 8;
    const ox = window.innerWidth / 2;
    const oy = window.innerHeight / 2;

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const el = document.createElement("span");
        el.textContent = SAD_EMOJIS[Math.floor(Math.random() * SAD_EMOJIS.length)];

        const scatterX = Math.random() * 160 - 80;
        const size = 2.2 + Math.random() * 1.2;
        const driftX = Math.random() * 60 - 30;
        const driftY = -(100 + Math.random() * 80);
        const duration = 1800 + Math.random() * 400;

        el.style.cssText = `
          position: fixed;
          top: ${oy}px;
          left: ${ox + scatterX}px;
          font-size: ${size}rem;
          pointer-events: none;
          user-select: none;
          opacity: 1;
          z-index: 9999;
          transform: translate(-50%, -50%) scale(0.4);
        `;

        container.appendChild(el);
        el.getBoundingClientRect();

        el.style.transition = `transform ${duration}ms cubic-bezier(0.2, 0.8, 0.3, 1), opacity ${duration}ms ease-in-out`;
        el.style.transform = `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) scale(1)`;

        setTimeout(() => {
          el.style.transition = "opacity 700ms ease-out";
          el.style.opacity = "0";
        }, duration * 0.55);

        setTimeout(() => el.remove(), duration + 800);
      }, i * 120);
    }
  }

  useEffect(() => {
    if (!trigger || !mood) return;
    if (mood === "happy") burstHappy();
    if (mood === "sad") burstSad();
  }, [trigger]);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          top: 0, left: 0,
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />
      <div
        ref={heartsRef}
        style={{
          position: "fixed",
          top: 0, left: 0,
          width: "100%", height: "100%",
          pointerEvents: "none",
          zIndex: 9999,
        }}
      />
    </>
  );
}