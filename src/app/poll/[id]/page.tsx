"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getVisitorFingerprint } from "@/lib/fingerprint";
import CommentSection from "@/components/CommentSection";

export default function PollRoute() {
  const params = useParams();
  const id = params.id as string;

  const results = useQuery(api.polls.getResults, {
    pollId: id as Id<"polls">,
  });

  const voteMutation = useMutation(api.polls.vote);

  const [fingerprint, setFingerprint] = useState<string>("");
  const [voted, setVoted] = useState<number | null>(null);
  const [error, setError] = useState<string>("");
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    getVisitorFingerprint().then(setFingerprint);
    const stored = localStorage.getItem(`voted_${id}`);
    if (stored !== null) setVoted(Number(stored));
  }, [id]);

  if (!results) return <p>Loading...</p>;

  const { poll, tally, totalVotes } = results;

  async function handleVote(index: number) {
    if (voted !== null || isVoting || !fingerprint) return;
    setIsVoting(true);
    setError("");
    try {
      await voteMutation({
        pollId: id as Id<"polls">,
        optionIndex: index,
        voterFingerprint: fingerprint,
      });
      setVoted(index);
      localStorage.setItem(`voted_${id}`, String(index));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setIsVoting(false);
    }
  }

  const hasVoted = voted !== null;

  return (
    <div className="poll-wrapper">
      <header className="poll-header">
        <h1 className="poll-question">{poll.question}</h1>
        <p className="poll-meta">
          {totalVotes} {totalVotes === 1 ? "vote" : "votes"} cast
        </p>
      </header>

      <ul className="poll-options">
        {poll.options.map((option, idx) => {
          const count = tally[idx] ?? 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const isWinner = hasVoted && count === Math.max(...tally);
          const isMyVote = voted === idx;

          return (
            <li key={idx} className={`poll-option ${isMyVote ? "my-vote" : ""}`}>
              <button
                className="option-btn"
                onClick={() => handleVote(idx)}
                disabled={hasVoted || isVoting || !fingerprint}
              >
                <span className="option-label">
                  {option}
                  {isMyVote && (
                    <span className="my-vote-badge">✓ Your vote</span>
                  )}
                </span>
                {hasVoted && <span className="option-pct">{pct}%</span>}
              </button>

              {hasVoted && (
                <div className="progress-track">
                  <div
                    className={`progress-bar ${isWinner ? "winner" : ""}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}

              {hasVoted && (
                <span className="option-count">
                  {count} {count === 1 ? "vote" : "votes"}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      {error && <p className="poll-error">{error}</p>}

      <CommentSection
        pollId={id as Id<"polls">}
        fingerprint={fingerprint}
      />
    </div>
  );
}