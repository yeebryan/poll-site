"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";

export default function HomePage() {
  const polls = useQuery(api.polls.list);

  if (!polls) {
    return (
      <div className="poll-loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="poll-wrapper">
      <h1 className="poll-question">Active Polls</h1>

      {polls.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>No polls yet.</p>
      ) : (
        <ul className="poll-options">
          {polls.map((poll: any) => (
            <li key={poll._id} className="poll-option">
              <Link href={`/poll/${poll._id}`} className="option-btn">
                {poll.question}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}