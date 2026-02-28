"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useState } from "react";

interface Props {
  pollId: Id<"polls">;
  fingerprint: string;
}

export default function CommentSection({ pollId, fingerprint }: Props) {
  const comments = useQuery(api.comments.list, { pollId });
  const postComment = useMutation(api.comments.post);
  const flagComment = useMutation(api.comments.flag);

  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fingerprint) return;
    setError("");
    setSuccess(false);
    setSubmitting(true);
    try {
      await postComment({
        pollId,
        displayName: name.trim(),
        content: content.trim(),
        authorFingerprint: fingerprint,
      });
      setContent("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  }

  function timeAgo(ts: number) {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <section className="comments-section">
      <h2 className="comments-heading">
        Comments
        {comments && (
          <span className="comments-count">{comments.length}</span>
        )}
      </h2>

      <form className="comment-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="form-label">Your name</label>
          <input
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Anonymous"
            maxLength={50}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label">Comment</label>
          <textarea
            className="form-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            maxLength={500}
            rows={3}
            required
          />
          <span className="char-count">{content.length}/500</span>
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">Comment posted!</p>}

        <button
          type="submit"
          className="submit-btn"
          disabled={submitting || !name.trim() || !content.trim()}
        >
          {submitting ? "Posting…" : "Post Comment"}
        </button>
      </form>

      <ul className="comment-list">
        {!comments ? (
          <li className="comment-loading">Loading comments…</li>
        ) : comments.length === 0 ? (
          <li className="comment-empty">Be the first to comment!</li>
        ) : (
          comments.map((c) => (
            <li key={c._id} className="comment-item">
              <div className="comment-meta">
                <span className="comment-author">{c.displayName}</span>
                <span className="comment-time">{timeAgo(c.createdAt)}</span>
                <button
                  className="flag-btn"
                  onClick={async () => {
                    await flagComment({ commentId: c._id });
                    alert("Comment reported. Thank you.");
                  }}
                  title="Report this comment"
                >
                  ⚑
                </button>
              </div>
              <p className="comment-content">{c.content}</p>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}