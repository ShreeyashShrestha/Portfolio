export type Vote = "like" | "dislike";

export function isValidVoter(value?: string): value is string {
  return Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value));
}

export function nextVote(previous: Vote | null, selected: Vote): Vote | null {
  return previous === selected ? null : selected;
}

export function calculateVoteCounts(likes: number, dislikes: number, previous: Vote | null, next: Vote | null) {
  return {
    likes: Math.max(0, likes + (next === "like" ? 1 : 0) - (previous === "like" ? 1 : 0)),
    dislikes: Math.max(0, dislikes + (next === "dislike" ? 1 : 0) - (previous === "dislike" ? 1 : 0)),
  };
}
