import { describe, expect, it } from "vitest";
import { INTERVIEW_TOPICS } from "../src/interview";
import { buildInterviewPost, buildPost } from "../src/post";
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

    expect(post.startsWith("AI Pulse \\| The Signals Shaping Tomorrow\n\nAI news roundup.")).toBe(true);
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

  it("shortens an overlong model draft while preserving every source link", () => {
    const sourceArticles = Array.from({ length: 5 }, (_, index) => ({
      ...articles[0],
      title: `AI story ${index + 1}`,
      url: `https://example.com/ai-story-${index + 1}`
    }));
    const post = buildPost("A useful technical observation. ".repeat(200), sourceArticles);

    expect(Array.from(post).length).toBeLessThanOrEqual(3000);
    expect(post).toContain("A useful technical observation.");
    expect(post).toContain("…");
    for (const article of sourceArticles) {
      expect(post).toContain(article.url);
    }
    expect(post.endsWith("#AI #ArtificialIntelligence #TechNews")).toBe(true);
  });

  it("fails clearly when required source links alone exceed LinkedIn's limit", () => {
    const oversizedSources = Array.from({ length: 5 }, (_, index) => ({
      ...articles[0],
      title: `AI story ${index + 1}`,
      url: `https://example.com/${"source".repeat(110)}-${index + 1}`
    }));

    expect(() => buildPost("AI news roundup.", oversizedSources)).toThrow(
      "source links and post metadata exceed"
    );
  });
});

describe("buildInterviewPost", () => {
  it("uses series and community hashtags without adding a sources section", () => {
    const post = buildInterviewPost(
      "RAG can retrieve fresh material, while fine-tuning shapes repeated behavior. #ModelGenerated\n\nSources:\nhttps://example.com/reference",
      INTERVIEW_TOPICS[3]
    );

    expect(post).toContain("AI Interview Ladder \\| From Fundamentals to Frontiers");
    expect(post).toContain("#AIInterviewLadder #AICommunity #RAG #LLM");
    expect(post).not.toContain("#ModelGenerated");
    expect(post).not.toContain("Sources:");
    expect(post).not.toContain("https://");
    expect(post.length).toBeLessThanOrEqual(3000);
  });

  it("preserves the full generated explainer in the published commentary", () => {
    const draft = [
      "What does self-attention do in a transformer?",
      "Self-attention lets each token in a sequence weigh information from other tokens when building a contextual representation.",
      "One trade-off is that attention weights alone do not fully explain a model's reasoning."
    ].join("\n");
    const post = buildInterviewPost(draft, INTERVIEW_TOPICS[0]);

    expect(post).toContain("AI Interview Ladder \\| From Fundamentals to Frontiers");
    expect(post).toContain("What does self-attention do in a transformer?");
    expect(post).toContain("Self-attention lets each token in a sequence");
    expect(post).toContain("attention weights alone do not fully explain");
    expect(post.endsWith("#AIInterviewLadder #AICommunity #Transformers #LLM")).toBe(true);
  });

  it("escapes LinkedIn little reserved characters while preserving hashtags", () => {
    const post = buildInterviewPost(
      "Compare A|B, {values}, @mentions, *bold*, and x_y.",
      INTERVIEW_TOPICS[0]
    );

    expect(post).toContain("AI Interview Ladder \\| From Fundamentals to Frontiers");
    expect(post).toContain("A\\|B, \\{values\\}, \\@mentions, \\*bold\\*, and x\\_y.");
    expect(post.endsWith("#AIInterviewLadder #AICommunity #Transformers #LLM")).toBe(true);
  });

  it("rejects an empty model draft", () => {
    expect(() => buildInterviewPost(" #generated ", INTERVIEW_TOPICS[0])).toThrow(
      "empty interview draft"
    );
  });

  it("rejects interview drafts over 900 characters", () => {
    expect(() => buildInterviewPost("x".repeat(901), INTERVIEW_TOPICS[0])).toThrow(
      "exceeds 900 characters"
    );
  });
});
