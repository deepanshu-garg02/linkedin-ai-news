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

  it("grounds the draft prompt in reviewed notes and excludes source links", () => {
    const prompt = buildInterviewPrompt(INTERVIEW_TOPICS[3]);

    expect(prompt).toContain("Use only the reviewed notes below.");
    expect(prompt).toContain("RAG");
    expect(prompt).not.toContain("arXiv");
    expect(prompt).toContain("Do not include Markdown headings, hashtags, URLs, citations");
  });
});
