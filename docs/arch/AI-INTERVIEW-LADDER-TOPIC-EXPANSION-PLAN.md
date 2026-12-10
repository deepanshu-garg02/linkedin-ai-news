# AI Interview Ladder — Topic Expansion Plan

**Status:** Implemented in `src/interview.ts`. This document preserves the expansion proposal; see the [architecture and handoff guide](./README.md) for the current end-to-end system and operating constraints.

This plan expands the existing reviewed topic bank in `src/interview.ts`. It adds durable AI engineering and agent-architecture concepts while improving existing cards where the idea is already covered. It does not propose changing the news-first workflow, LinkedIn publishing behavior, or KV-based topic rotation.

## Goals

- Add useful interview topics across the existing five pillars: LLM Concepts, AI System Design, AI Agents, Backend, and Evals.
- Explain mechanisms, assumptions, and trade-offs rather than presenting a glossary definition.
- Merge overlapping ideas into existing cards where a separate card would repeat the same lesson.
- Keep each card grounded in reviewed notes and references before Workers AI drafts a post.
- Preserve the established editorial target: roughly 65% technical substance and 35% accessible explanation.

## Added topic cards

| Topic ID | Pillar | Interview question / focus | Key nuance to cover |
| --- | --- | --- | --- |
| `tokenizer-bias` | LLM Concepts | How can tokenization affect model behavior and cost? | Token boundaries differ across languages, names, code, and unusual strings; token counts and model behavior can be uneven. Avoid implying that tokenization alone explains every performance gap. |
| `rope-scaling` | LLM Concepts | How can RoPE scaling extend a model's context length? | Explain rotary position information and context-extension approaches; longer configured context does not guarantee reliable use of distant information. |
| `attention-sinks` | LLM Concepts | What are attention sinks, and why can they matter for long-context generation? | Certain early tokens may attract attention; describe observed behavior and serving implications without treating the phenomenon as a universal explanation of attention. |
| `mixture-of-experts` | LLM Concepts | How does a Mixture-of-Experts model route a token? | Distinguish total parameters from activated experts per token; discuss routing quality, load balancing, and serving complexity. |
| `logit-bias` | LLM Concepts | What does logit bias change during generation? | It adjusts selected token probabilities; tokenization matters, and steering token choice does not guarantee a semantic outcome or correct reasoning. |
| `conformal-prediction` | Evals | How can conformal prediction provide calibrated prediction sets? | Explain coverage under its assumptions and calibration data; distribution shift or violated assumptions can undermine the guarantee. |
| `ring-attention` | AI System Design | How does Ring Attention distribute long-sequence attention across devices? | Cover sequence partitioning and communication trade-offs; distinguish parallelism benefits from eliminating the underlying compute and memory costs. |
| `medusa-decoding` | AI System Design | How do Medusa heads accelerate autoregressive decoding? | Explain multiple draft-token proposals and verification; compare carefully with speculative decoding and note that speedups depend on workload and acceptance. |
| `differential-privacy` | Backend | What does differential privacy guarantee, and what does it cost? | Introduce a formal privacy budget and privacy-utility trade-off; distinguish the guarantee from anonymization and explain that implementation assumptions matter. |
| `parallel-hypothesis-search` | AI Agents | When should an agent system explore several candidate approaches in parallel? | Parallel workers can explore alternatives, but increase cost and coordination; define how results are compared and when exploration stops. |
| `disposable-workers-and-external-state` | AI Agents | How can disposable workers coordinate through durable external state? | Workers perform bounded tasks and write findings/progress to shared state; a planner or later worker can resume without relying on one long-lived context. Cover state ownership, conflicts, and resumability. |
| `cross-agent-verification` | Evals | How can an independent agent verify another agent's result? | Use a separate reviewer and explicit criteria; independence can reduce some errors but does not guarantee correctness, especially when reviewers share assumptions or tools. |
| `event-driven-agent-wakeups` | AI Agents | How can events resume an agent planner when new work is ready? | A worker signals completion through a durable event or queue rather than requiring continuous polling; discuss delivery, duplicate events, ordering, and recovery. |
| `difficulty-aware-strategy-switching` | AI Agents | How can a system choose between focused work and broad parallel exploration? | Estimate task difficulty and select a strategy, with thresholds, budgets, and fallback behavior; difficulty estimates are uncertain and should be evaluated. |

## Existing cards strengthened

These concepts were already represented in the bank. Their reviewed notes were retained where they already covered the nuance or refined; duplicate topic IDs were not added:

| Existing coverage | Proposed refinement |
| --- | --- |
| KV cache | Emphasize reuse of attention keys and values, memory growth with sequence length/concurrency, and the difference from caching completed answers. |
| Decoding controls | Explain temperature as changing the sampling distribution; neither temperature nor top-p is a factuality control. |
| Embeddings / vector search | Make explicit that cosine similarity is not the same as relevance, entailment, or truth; similarity thresholds require task-specific evaluation. |
| Prompt and semantic caching | Clarify exact-prefix reuse versus semantic answer reuse, including freshness, privacy boundaries, and stale-result risk. |
| Bi-encoders and cross-encoders | Emphasize efficient candidate retrieval followed by more expensive cross-encoder reranking. |
| Parameter-efficient fine-tuning | Retain LoRA/QLoRA coverage and explain which parameters are trained and what memory/quality trade-offs remain. |
| Speculative decoding | Keep the existing draft-and-verify explanation; distinguish it from Medusa-style additional prediction heads. |
| Agent memory | Add episodic memory as a failure/success note that future attempts may consult; include provenance, staleness, privacy, and the risk of retaining a mistaken lesson. |
| Multi-agent orchestration | Cross-link to parallel hypothesis search, bounded disposable workers, and independent verification without making the existing overview card a duplicate of each pattern. |
| State and checkpoints | Cross-link to external state as a coordination mechanism, distinguishing durable workflow checkpoints from shared task results. |

## Topic-card authoring requirements

Each added or revised card should include:

- A stable, unique kebab-case ID.
- One existing pillar and an appropriate Foundation, Intermediate, or Advanced level.
- An interview-style question.
- Two or three reviewed notes covering the core mechanism and a meaningful limitation or trade-off.
- Three to five relevant hashtags after the series/community tags are applied by the post formatter.
- Credible references that support the notes; keep citations internal rather than adding source links to the LinkedIn post.

The drafting prompt should continue to target roughly 65% technical substance and 35% accessible explanation as an editorial guideline, not a literal word-count ratio. Define necessary terminology briefly and use a practical implication where it helps explain the concept.

## Rotation and compatibility

- Keep topic selection and recording on the existing KV topic-usage key.
- New topic IDs have no prior usage timestamp and will naturally enter rotation as unused topics; no history reset or KV deletion is planned.
- Existing IDs should remain stable when notes or hashtags are refined so saved usage history remains valid.
- Record a topic as used only after LinkedIn confirms publication, as the current workflow does.
- Topic usage remains separate from the per-slot publication markers. The current schedule uses separate morning/evening guards and checks a legacy per-day key during migration.

## Acceptance criteria

- Every new card has a unique ID, valid pillar and level, non-empty reviewed notes, references, and a valid hashtag set.
- The new concepts do not duplicate existing cards; overlapping material is integrated into the listed existing cards.
- Topic rotation selects newly added cards without requiring a KV migration and retains existing usage history.
- Prompt output follows the 65/35 editorial target, stays within the current character limit, and contains no generated citations, source list, or URLs.
- News remains the primary content path; this expansion only changes the fallback topic library.

## Implementation summary

- Added the 14 new cards above and refined the overlapping existing cards.
- Added tests for unique IDs, reviewed notes, references, valid hashtags, and rotation of unseen topics while preserving existing usage history.
- The topic-usage key and news-first workflow were preserved. The current two-slot schedule has independent morning/evening publication keys and retains a legacy daily-key check.
- Topic changes are in the current implementation; see the architecture guide for the authoritative runtime behavior and deployment caution.
