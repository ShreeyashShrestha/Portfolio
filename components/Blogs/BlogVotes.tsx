"use client";

import { useEffect, useState } from "react";
import { BiLike, BiDislike } from "react-icons/bi";
import { useBlogVoteChallenge } from "./BlogVoteSecurity";

export default function BlogVotes({ id, initialLikes, initialDislikes, onCountsChange, voterReady = true }: { id: string; initialLikes: number; initialDislikes: number; onCountsChange?: (id: string, likes: number, dislikes: number) => void; voterReady?: boolean }) {
  const challenge = useBlogVoteChallenge();
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [myVote, setMyVote] = useState<"like" | "dislike" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [voteLoaded, setVoteLoaded] = useState(false);

  useEffect(() => {
    if (!voterReady) return;
    let active = true;
    fetch(`/api/blogs/${encodeURIComponent(id)}/vote`).then(response => response.ok ? response.json() : null).then(data => {
      if (!active || !data) return;
      setLikes(data.likes); setDislikes(data.dislikes); setMyVote(data.myVote);
      onCountsChange?.(id, data.likes, data.dislikes);
      setVoteLoaded(true);
    }).catch(() => {});
    return () => { active = false; };
  }, [id, onCountsChange, voterReady]);

  async function vote(value: "like" | "dislike") {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const turnstileToken = await challenge.getToken();
      const response = await fetch(`/api/blogs/${encodeURIComponent(id)}/vote`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value, turnstileToken }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save your vote.");
      setLikes(data.likes); setDislikes(data.dislikes); setMyVote(data.myVote);
      onCountsChange?.(id, data.likes, data.dislikes);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save your vote."); }
    finally { challenge.reset(); setBusy(false); }
  }

  return <div className="flex items-center gap-2" aria-label="Blog likes and dislikes">
    <button type="button" disabled={busy || !voterReady || !voteLoaded} onClick={() => vote("like")} aria-pressed={myVote === "like"} aria-label={`Like, ${likes} likes`} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm transition hover:bg-muted disabled:opacity-60 ${myVote === "like" ? "text-brand" : "text-muted-foreground"}`}><BiLike className="h-5 w-5" />{likes}</button>
    <button type="button" disabled={busy || !voterReady || !voteLoaded} onClick={() => vote("dislike")} aria-pressed={myVote === "dislike"} aria-label={`Dislike, ${dislikes} dislikes`} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm transition hover:bg-muted disabled:opacity-60 ${myVote === "dislike" ? "text-destructive" : "text-muted-foreground"}`}><BiDislike className="h-5 w-5" />{dislikes}</button>
    {error && <span className="text-xs text-destructive" role="alert">{error}</span>}
  </div>;
}
