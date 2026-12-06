import { describe, expect, it } from "vitest";
import { buildPost } from "../src/post";
import type { FeedArticle } from "../src/feeds";

const articles: FeedArticle[] = [
  {
    title: "AI policy update",
    url: "https://example.com/ai-policy",
    description: "An update about AI policy.",
    publishedAt: Date.parse("2026-12-06T00:00:00Z")
  }
];

describe("buildPost", () => {
  it("removes model artifacts and puts hashtags after the source links", () => {
    const post = buildPost(
      "## Post\n\nAI news roundup. #AI #OpenAI\nSource links will be appended separately.\nSources will be included below.",
      articles
    );

    expect(post.startsWith("AI Pulse | The Signals Shaping Tomorrow\n\nAI news roundup.")).toBe(true);
    expect(post).not.toContain("## Post");
    expect(post).not.toContain("Source links will be appended separately.");
    expect(post).not.toContain("Sources will be included below.");
    expect(post).toContain("Sources:\n- AI policy update\n  https://example.com/ai-policy");
    expect(post.split("\n").at(-1)).toBe("#AI #OpenAI #ArtificialIntelligence");
    expect(post.length).toBeLessThanOrEqual(3000);
  });

  it("adds relevant fallback hashtags when the model omits them", () => {
    const post = buildPost("AI news roundup.", articles);

    expect(post.endsWith("#AI #ArtificialIntelligence #TechNews")).toBe(true);
  });
});
