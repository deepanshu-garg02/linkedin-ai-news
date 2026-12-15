import { describe, expect, it } from "vitest";
import { INTERVIEW_TOPICS } from "../src/interview";
import { buildInterviewPost, buildPost, serializeNewsDraft } from "../src/post";
import type { FeedArticle } from "../src/feeds";

const articles: FeedArticle[] = [
  {
    title: "AI policy update",
    url: "https://example.com/ai-policy",
    description: "An update about AI policy.",
    publishedAt: Date.parse("2026-12-06T00:00:00Z")
  }
];

const storyHashtags = ["#AI", "#MachineLearning", "#TechNews"];

function newsDraft(stories: string[], tags = storyHashtags): string {
  return JSON.stringify(stories.map((story) => ({ story, hashtags: tags })));
}

describe("buildPost", () => {
  it("renders a crisp story point with its source link below and hashtags in the footer", () => {
    const post = buildPost(newsDraft(["An AI lab released a new open model for code generation."]), articles);

    expect(post).toContain(
      "AI Pulse \\| The Signals Shaping Tomorrow\n\n• An AI lab released a new open model for code generation.\nhttps://example.com/ai-policy"
    );
    expect(post).not.toContain("Sources:");
    expect(post).not.toContain("Read the story:");
    expect(post.split("\n").at(-1)).toBe("#AI #MachineLearning #TechNews");
    expect(post.length).toBeLessThanOrEqual(3000);
  });

  it("keeps four story points linked to their sources and groups twelve hashtags in the footer", () => {
    const sourceArticles = Array.from({ length: 4 }, (_, index) => ({
      ...articles[0],
      title: `AI story ${index + 1}`,
      url: `https://example.com/ai-story-${index + 1}`
    }));
    const stories = [
      "A lab released an open model for code generation.",
      "A provider expanded its AI compute region.",
      "Researchers introduced a new evaluation benchmark.",
      "A startup launched an AI coding assistant."
    ];
    const hashtags = [
      ["#AI", "#OpenModels", "#Coding"],
      ["#AIInfrastructure", "#CloudComputing", "#GPUs"],
      ["#AIEvaluation", "#Benchmark", "#Research"],
      ["#AIStartup", "#DeveloperTools", "#CodeAssistant"]
    ];
    const draft = JSON.stringify(stories.map((story, index) => ({
      story,
      hashtags: hashtags[index]
    })));
    const post = buildPost(draft, sourceArticles);

    for (const [index, story] of stories.entries()) {
      expect(post).toContain(`• ${story}\n${sourceArticles[index].url}`);
    }
    expect(post.split("\n").slice(-4)).toEqual(hashtags.map((group) => group.join(" ")));
    expect(post.split("\n").slice(-4).every(
      (line) => line.match(/#[\p{L}\p{N}_]+/gu)?.length === 3
    )).toBe(true);
  });

  it("shortens overlong story points while preserving every source link and hashtag group", () => {
    const sourceArticles = Array.from({ length: 5 }, (_, index) => ({
      ...articles[0],
      title: `AI story ${index + 1}`,
      url: `https://example.com/ai-story-${index + 1}`
    }));
    const post = buildPost(
      newsDraft(Array.from({ length: 5 }, () => "A useful technical observation. ".repeat(20))),
      sourceArticles
    );

    expect(Array.from(post).length).toBeLessThanOrEqual(3000);
    expect(post).toContain("A useful technical observation.");
    expect(post).toContain("…");
    for (const article of sourceArticles) {
      expect(post).toContain(article.url);
    }
    expect(post.split("\n").slice(-5).every(
      (line) => line.match(/#[\p{L}\p{N}_]+/gu)?.length === 3
    )).toBe(true);
  });

  it("fails clearly when required source links and hashtags exceed LinkedIn's limit", () => {
    const oversizedSources = Array.from({ length: 5 }, (_, index) => ({
      ...articles[0],
      title: `AI story ${index + 1}`,
      url: `https://example.com/${"source".repeat(110)}-${index + 1}`
    }));

    expect(() => buildPost(newsDraft(Array.from({ length: 5 }, () => "A short story.")), oversizedSources)).toThrow(
      "source links and hashtags exceed"
    );
  });

  it("accepts Workers AI structured JSON responses", () => {
    const response = [{
      story: "A lab released an AI model.",
      hashtags: storyHashtags
    }];
    const post = buildPost(serializeNewsDraft(response), articles);

    expect(post).toContain("• A lab released an AI model.");
    expect(post.endsWith("#AI #MachineLearning #TechNews")).toBe(true);
  });

  it("rejects Workers AI responses that are neither text nor structured JSON", () => {
    expect(() => serializeNewsDraft(null)).toThrow("text or structured JSON");
  });

  it("rejects malformed or incomplete story and hashtag output", () => {
    expect(() => buildPost("not JSON", articles)).toThrow("valid JSON");
    expect(() => buildPost(newsDraft([]), articles)).toThrow("exactly 1 news stories");
    expect(() => buildPost(newsDraft(["A story."], ["#AI", "#News"]), articles))
      .toThrow("exactly three hashtags");
  });

  it("normalizes recoverable hashtag formatting without changing the source or story", () => {
    const post = buildPost(
      newsDraft(["A lab released an AI model."], [" AI ", "#Machine Learning", "#Open-Source"]),
      articles
    );

    expect(post).toContain("• A lab released an AI model.\nhttps://example.com/ai-policy");
    expect(post.endsWith("#AI #MachineLearning #OpenSource")).toBe(true);
  });

  it("rejects ambiguous hashtags and tags that become duplicates after normalization", () => {
    expect(() => buildPost(newsDraft(["A story."], ["#AI", "#AI #News", "#Tech"]), articles))
      .toThrow("invalid hashtag 2 for news story 1");
    expect(() => buildPost(newsDraft(["A story."], ["#AI", " ", "#Tech"]), articles))
      .toThrow("invalid hashtag 2 for news story 1");
    expect(() => buildPost(newsDraft(["A story."], ["#MachineLearning", "machine-learning", "#Tech"]), articles))
      .toThrow("duplicate hashtags for news story 1");
  });

  it("accepts a valid JSON array wrapped in model preamble and code fences", () => {
    const wrappedDraft = `assistant

Here is the array of concise LinkedIn news-digest items:

\`\`\`
${newsDraft(["A model released a new AI feature."])}
\`\`\``;
    const post = buildPost(wrappedDraft, articles);

    expect(post).toContain("• A model released a new AI feature.");
    expect(post).toContain("\nhttps://example.com/ai-policy");
    expect(post.endsWith("#AI #MachineLearning #TechNews")).toBe(true);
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
