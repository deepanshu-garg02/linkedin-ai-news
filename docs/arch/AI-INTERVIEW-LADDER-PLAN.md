# AI Interview Ladder — Feature Plan

**Status:** Implemented. This is the design record; the canonical current behavior and state model are in the [architecture and handoff guide](./README.md). The pre-fallback system is described in the historical [v0 baseline](./v0.md).

## Goal

On a scheduled run when there is no fresh, unposted AI news to share, publish one useful AI interview explainer instead of publishing nothing.

The series title is **AI Interview Ladder | From Fundamentals to Frontiers**. Topics should help a technically curious professional prepare for AI interviews: clear enough to follow without specialist knowledge, but substantive enough to include real concepts and trade-offs.

## Content principles

- Keep every topic directly related to AI, machine learning, or building AI systems.
- Target roughly 65% technical substance and 35% accessible explanation as an editorial guide, not a literal word-count split. Explain the core mechanism and a meaningful trade-off, define jargon briefly, and connect the concept to a practical implication.
- Avoid both oversimplified analogies with no technical substance and research-paper-level detail.
- Use a reviewed topic bank with trusted reference material. Workers AI may shape the writing, but should not invent topics, facts, benchmarks, or citations.
- For interview-topic posts, keep reference links with the internal topic notes; do not append a source list to the LinkedIn post by default.
- Maintain the current conversational style and finish with three to five relevant hashtags.

## Proposed workflow

1. Fetch configured feeds and filter stories using the existing freshness and deduplication rules.
2. **If eligible news exists:** use the current news-posting path unchanged.
3. **If at least one feed succeeded but no eligible news exists:** choose the next unused or least-recently-used interview topic and draft an explainer from its reviewed notes.
4. Validate the draft against the normal post requirements, then publish it to the same LinkedIn profile.
5. Record the topic as used only after LinkedIn confirms publication.
6. **If all feeds fail:** fail visibly as the workflow does today; do not disguise a feed outage as a no-news day by publishing fallback content.

This keeps news as the priority and allows no more than one post per workflow run.

## Topic organization

The reviewed bank in `src/interview.ts` is curated from a broader 100-concept roadmap rather than copying all 100 entries. It merges existing coverage, prioritizes durable concepts that make useful interview discussions, and groups the rotation into five progressive pillars:

| Pillar | Representative coverage |
| --- | --- |
| LLM Concepts | Tokenization and tokenizer bias, attention and attention sinks, embeddings, context windows and RoPE scaling, decoding, structured outputs, multimodal models, fine-tuning, quantization, MoE, and distillation |
| AI System Design | RAG and retrieval, BM25 and vector search, model routing, caching, streaming and latency, inference serving, speculative and Medusa decoding, Ring Attention, rate limits, and cost trade-offs |
| AI Agents | Tool calling, agent loops, planning, memory, MCP, human approval, checkpoints, multi-agent orchestration, parallel search, disposable workers, and event-driven coordination |
| Backend | Retries and idempotency, background jobs, authentication and tenant isolation, differential privacy, data integrity, validation, and observability |
| Evals | Golden datasets, error analysis, LLM judges, conformal prediction, cross-agent verification, retrieval and trajectory evaluation, regression checks, tracing, and user feedback |

Overlapping entries are combined where they teach the same core decision. Vendor-specific frameworks and products (for example, LangGraph, the OpenAI Agents SDK, and Langfuse) are examples or references rather than separate evergreen topics. Each topic card contains a stable ID, pillar, level, interview question, reviewed notes, relevant hashtags, and internal references.

## Post structure

Each post should:

1. Open with an interview-style question or a direct, specific hook.
2. Give a clear answer in everyday professional language.
3. Explain one practical implication, example, or trade-off.
4. End with a memorable takeaway, not generic engagement bait.
5. Include three to five relevant hashtags on the final line.

Keep the post within the existing character limit and do not add URLs, an AI-generated preamble, or a separate sources section.

### Hashtag strategy

Use a mix that helps readers recognize the series and discover it through relevant AI communities:

- Include the recurring series hashtag `#AIInterviewLadder`.
- Add one broad community/discovery tag such as `#AICommunity`, `#ArtificialIntelligence`, or `#MachineLearning`.
- Add one or two tags specific to the topic, such as `#RAG`, `#LLM`, or `#MLOps`.
- Keep the total to three to five; choose tags for relevance rather than adding trending or unrelated tags.

## Example

**AI Interview Ladder | From Fundamentals to Frontiers**

**RAG or fine-tuning: how do you choose?**

Use retrieval-augmented generation (RAG) when a model needs current or private information, or when answers should be grounded in material that can be retrieved and checked.

Fine-tuning is better suited to consistent task behavior, formats, or specialized patterns. It is usually not the right way to keep changing facts up to date.

Some systems use both: retrieval supplies fresh context; fine-tuning shapes how the model responds.

**A useful rule of thumb: changing knowledge → RAG; changing behavior → fine-tuning.**

#AIInterviewLadder #AICommunity #RAG #LLM

## State and duplicate protection

- Keep interview-topic usage separate from the existing article URL deduplication data.
- Rotate through the topic bank before reusing a topic; update usage only after confirmed publication.
- Use a separate per-India schedule-slot marker for the morning and evening Cron runs. Continue checking the legacy per-day marker so an older publication on that date blocks both slots during migration.
- The current KV store is eventually consistent, not a transactional lock. Avoid concurrent manual triggers; if strict protection against simultaneous runs becomes necessary, evaluate a Durable Object rather than treating KV as atomic.

## Failure handling

- If topic selection or drafting fails, surface a failed workflow; do not publish a blank or success-shaped fallback.
- Validate the generated post for length, required structure, and hashtags before sending it.
- Keep LinkedIn publishing to a single attempt. If the request times out or returns an ambiguous error, inspect LinkedIn before retrying.
- Do not mark the topic as published unless the LinkedIn publish step succeeds.

## Acceptance criteria

- Fresh eligible news still takes priority and follows the current path.
- A healthy feed run with no eligible stories selects and publishes one interview topic.
- All-feed failure does not trigger an interview post.
- Topic rotation avoids recent repeats and is updated only after a confirmed post.
- A second run in the same India schedule slot is skipped when its marker is visible; the other slot may publish once. The legacy daily marker blocks both slots. KV is eventually consistent and does not guarantee exclusion for concurrent triggers.
- The generated copy stays balanced: understandable to a technically curious professional, technically meaningful, accurate to the reviewed topic notes, and within the post limit.
- Existing hashtag, natural-tone, and no-source-list conventions are preserved.

## Rollout and operations

- Pushing the implementation to `main` triggers the connected Cloudflare Workers Builds deployment.
- The first manual or scheduled run can publish publicly; inspect the Workflow result and LinkedIn feed before manually retrying an ambiguous publish.
- The existing news path remains first priority. A fallback post is generated only when at least one source succeeds and there are no eligible, unposted stories.
- The project now schedules at 08:30 and 20:30 IST. News URLs are deduplicated across both runs; slot-level guards allow two distinct posts per India date.
