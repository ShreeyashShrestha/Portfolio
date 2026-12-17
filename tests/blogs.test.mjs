import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBlogBody } from "../lib/blog-submission.ts";
import { calculateVoteCounts, isValidVoter, nextVote } from "../lib/blog-votes.ts";
import { isTurnstileResponseValid } from "../lib/turnstile-validation.ts";

function textBlock(text, extras = {}) {
  return {
    _type: "block",
    style: "normal",
    children: [{ _type: "span", text, marks: [] }],
    markDefs: [],
    ...extras,
  };
}

test("blog parser normalizes text and keeps only safe links and marks", () => {
  const result = parseBlogBody([textBlock("A".repeat(50), {
    markDefs: [
      { _key: "safe", _type: "link", href: "https://example.com/path" },
      { _key: "unsafe", _type: "link", href: "javascript:alert(1)" },
    ],
    children: [{ _type: "span", text: "A".repeat(50), marks: ["strong", "safe", "unsafe", "untrusted"] }],
  })]);

  assert.equal(result.textLength, 50);
  assert.equal(result.body[0]._key, "b0");
  assert.deepEqual(result.body[0].markDefs, [{ _key: "link-0-0", _type: "link", href: "https://example.com/path" }]);
  assert.deepEqual(result.body[0].children[0].marks, ["strong", "link-0-0"]);
});

test("blog parser rejects short, malformed, and oversized content", () => {
  assert.throws(() => parseBlogBody([]), /at least 50 characters/);
  assert.throws(() => parseBlogBody([textBlock("short")]), /at least 50 characters/);
  assert.throws(() => parseBlogBody([textBlock("A".repeat(30001))]), /no more than 30,000/);
  assert.throws(() => parseBlogBody([{ _type: "codeBlock", code: "x".repeat(10001) }]), /fewer than 10,000/);
  assert.throws(() => parseBlogBody([textBlock("A".repeat(50), { children: [{ _type: "image", text: "bad" }] })]), /invalid/);
});

test("vote transitions add, remove, and switch one vote without count drift", () => {
  assert.equal(nextVote(null, "like"), "like");
  assert.deepEqual(calculateVoteCounts(0, 0, null, "like"), { likes: 1, dislikes: 0 });
  assert.equal(nextVote("like", "like"), null);
  assert.deepEqual(calculateVoteCounts(1, 0, "like", null), { likes: 0, dislikes: 0 });
  assert.equal(nextVote("like", "dislike"), "dislike");
  assert.deepEqual(calculateVoteCounts(1, 0, "like", "dislike"), { likes: 0, dislikes: 1 });
});

test("vote writes reject missing and malformed voter ids", () => {
  assert.equal(isValidVoter("5a7511c5-a114-47ca-b41e-8fb54ea40d7e"), true);
  assert.equal(isValidVoter(undefined), false);
  assert.equal(isValidVoter("not-a-voter-id"), false);
});

test("vote captcha accepts only the expected action and hostname", () => {
  assert.equal(isTurnstileResponseValid({ success: true, hostname: "example.com", action: "vote" }, "example.com", "vote"), true);
  assert.equal(isTurnstileResponseValid({ success: true, hostname: "other.com", action: "vote" }, "example.com", "vote"), false);
  assert.equal(isTurnstileResponseValid({ success: true, hostname: "example.com", action: "submit" }, "example.com", "vote"), false);
  assert.equal(isTurnstileResponseValid({ success: false, hostname: "example.com", action: "vote" }, "example.com", "vote"), false);
});
