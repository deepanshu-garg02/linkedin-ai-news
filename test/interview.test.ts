import { describe, expect, it } from "vitest";
import {
  INTERVIEW_TOPICS,
  buildInterviewPrompt,
  isTopicUsageState,
  selectNextInterviewTopic
} from "../src/interview";

describe("AI Interview Ladder topics", () => {
  it("starts at the first topic and then selects the least recently used topic", () => {
    const first = selectNextInterviewTopic({});
    expect(first).toBe(INTERVIEW_TOPICS[0]);

    const second = selectNextInterviewTopic({ [first.id]: 100 });
    expect(second).toBe(INTERVIEW_TOPICS[1]);

    const usage = Object.fromEntries(
      INTERVIEW_TOPICS.map((topic, index) => [
        topic.id,
        index === 0 ? 100 : index === 1 ? 200 : index === 2 ? 50 : 300
      ])
    );
    const leastRecent = selectNextInterviewTopic(usage);
    expect(leastRecent).toBe(INTERVIEW_TOPICS[2]);
  });

  it("validates stored topic history before using it", () => {
    expect(isTopicUsageState({ attention: 1_796_533_800_000 })).toBe(true);
    expect(isTopicUsageState({ attention: "yesterday" })).toBe(false);
    expect(isTopicUsageState([])).toBe(false);
  });

  it("covers retrieval and fine-tuning concepts in the topic bank", () => {
    const topicIds = INTERVIEW_TOPICS.map(({ id }) => id);

    expect(topicIds).toEqual(expect.arrayContaining([
      "bm25",
      "vector-search",
      "bi-vs-cross-encoders",
      "hybrid-retrieval",
      "parameter-efficient-fine-tuning",
      "supervised-vs-preference-tuning",
      "fine-tuning-data"
    ]));
  });

  it("keeps the curated bank unique, reviewed, and balanced across five pillars", () => {
    const topicIds = INTERVIEW_TOPICS.map(({ id }) => id);
    const pillars = new Set(INTERVIEW_TOPICS.map(({ area }) => area));

    expect(new Set(topicIds).size).toBe(topicIds.length);
    expect(pillars).toEqual(new Set([
      "LLM Concepts",
      "AI System Design",
      "AI Agents",
      "Backend",
      "Evals"
    ]));
    expect(INTERVIEW_TOPICS.every(({ notes, references }) =>
      notes.length > 0 && references.length > 0
    )).toBe(true);
    expect(topicIds).toEqual(expect.arrayContaining([
      "tokenization-and-token-costs",
      "model-routing-and-fallbacks",
      "model-context-protocol",
      "retries-and-idempotency",
      "llm-as-a-judge"
    ]));
  });

  it("adds the planned expansion cards without duplicating existing topics", () => {
    const newTopicIds = [
      "tokenizer-bias",
      "rope-scaling",
      "attention-sinks",
      "mixture-of-experts",
      "logit-bias",
      "conformal-prediction",
      "ring-attention",
      "medusa-decoding",
      "differential-privacy",
      "parallel-hypothesis-search",
      "disposable-workers-and-external-state",
      "cross-agent-verification",
      "event-driven-agent-wakeups",
      "difficulty-aware-strategy-switching"
    ];
    const topicsById = new Map<string, (typeof INTERVIEW_TOPICS)[number]>(
      INTERVIEW_TOPICS.map((topic) => [topic.id, topic])
    );

    expect(new Set(INTERVIEW_TOPICS.map(({ id }) => id)).size).toBe(INTERVIEW_TOPICS.length);
    for (const id of newTopicIds) {
      const topic = topicsById.get(id);
      expect(topic, `missing topic: ${id}`).toBeDefined();
      expect(topic?.notes.length).toBeGreaterThanOrEqual(2);
      expect(topic?.references.length).toBeGreaterThan(0);
      expect(topic?.hashtags.every((tag) => /^#[\p{L}\p{N}_]+$/u.test(tag))).toBe(true);
    }
  });

  it("rotates to unseen expansion topics without resetting existing usage", () => {
    const newTopicIds = new Set([
      "tokenizer-bias",
      "rope-scaling",
      "attention-sinks",
      "mixture-of-experts",
      "logit-bias",
      "conformal-prediction",
      "ring-attention",
      "medusa-decoding",
      "differential-privacy",
      "parallel-hypothesis-search",
      "disposable-workers-and-external-state",
      "cross-agent-verification",
      "event-driven-agent-wakeups",
      "difficulty-aware-strategy-switching"
    ]);
    const existingUsage = Object.fromEntries(
      INTERVIEW_TOPICS
        .filter(({ id }) => !newTopicIds.has(id))
        .map(({ id }) => [id, 100])
    );

    expect(selectNextInterviewTopic(existingUsage).id).toBe("tokenizer-bias");
    expect(selectNextInterviewTopic({ "tokenizer-bias": 200, ...existingUsage }).id)
      .toBe("rope-scaling");
  });

  it("grounds the draft prompt in reviewed notes and excludes source links", () => {
    const prompt = buildInterviewPrompt(INTERVIEW_TOPICS[3]);

    expect(prompt).toContain("Use only the reviewed notes below.");
    expect(prompt).toContain("roughly 65% technical substance and 35% accessible explanation");
    expect(prompt).toContain("not a literal word-count split");
    expect(prompt).toContain("RAG");
    expect(prompt).not.toContain("arXiv");
    expect(prompt).toContain("Do not include Markdown headings, hashtags, URLs, citations");
  });
});
