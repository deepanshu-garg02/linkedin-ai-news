# LinkedIn AI News Automation — Architecture and Handoff

**Last reviewed:** 2026-12-10  
**Project:** `linkedin-ai-news`  
**Purpose:** Give a new engineer or AI assistant enough context to understand, test, and safely operate this repository without relying on chat history.

This is the canonical architecture document for the current implementation. It describes the repository's current source, including the uncommitted source-link formatting change noted below. For setup commands and secret configuration, see the repository [README](../../README.md). Historical plans are linked from the [documentation index](../README.md).

## Current status and change boundary

- The twice-daily schedule is configured and deployed by commit `d57e3e6` (`Schedule AI news posts twice daily`).
- The current working tree also contains an **uncommitted, unstaged** change removing the `Read the story:` label from AI Pulse source URLs. The source URL is now formatted directly below its story point. That formatting change has not been committed or deployed as of this document's review.
- Do not assume a source edit is live merely because it exists in the checkout. Check `git status`, the relevant commit, and the Cloudflare Workers Builds result before describing behavior as deployed.
- There is no Cloudflare AI Search binding or project API-token integration. The Worker uses the native Workers AI binding for text generation.

## System at a glance

```text
Cloudflare Cron Trigger
  -> Worker scheduled() handler (src/index.ts)
    -> DAILY_AI_NEWS Workflow instance (src/workflow.ts)
      -> validate configuration and check the KV slot/day guard
      -> fetch four RSS/Atom feeds concurrently
      -> select recent, unposted stories (maximum five), or choose a reviewed fallback topic
      -> generate copy with Workers AI
      -> validate and format the post
      -> publish publicly to LinkedIn using POST /rest/posts
      -> record publication and deduplication state in Workers KV
```

Services:

| Component | Role |
| --- | --- |
| Cloudflare Worker `linkedin-ai-news` | Receives Cron Trigger events and starts Workflow instances. |
| Cloudflare Workflow `linkedin-ai-news-digest` | Runs the durable feed, selection, generation, publishing, and state-recording steps. |
| Workers AI binding `AI` | Runs `@cf/meta/llama-4-scout-17b-16e-instruct`; no external AI API key is configured. |
| Workers KV binding `NEWS_DEDUPE` | Stores article hashes, publication guards, and AI Interview Ladder topic-use timestamps. |
| LinkedIn Posts API | Publishes public member posts to the configured author URN. |

This is a standalone project, separate from the portfolio's Cloudflare Pages site. GitHub pushes to `main` are handled by the connected Cloudflare Workers Builds deployment. A source change does not itself run or publish a post; Cron or an explicitly triggered Workflow instance does that.

## Schedule and trigger path

The schedule is in [`wrangler.jsonc`](../../wrangler.jsonc):

| Cron UTC | India Standard Time | Meaning |
| --- | --- | --- |
| `0 3 * * *` | 08:30 every day | Morning publication slot |
| `0 15 * * *` | 20:30 every day | Evening publication slot |

Cloudflare Cron expressions use UTC. IST is UTC+05:30 and does not observe daylight-saving changes.

[`src/index.ts`](../../src/index.ts) implements the Worker's `scheduled()` handler. For each Cron event, it calls `env.DAILY_AI_NEWS.create()` with `controller.scheduledTime` in the Workflow payload. The schedule is not separately declared on the Workflow resource; the Worker Cron Trigger is the entry point.

The same timestamp determines both the news freshness window and the publication-guard date/slot. A manual Workflow trigger must supply a valid millisecond `scheduledTime`; triggering production can publish publicly.

## Workflow behavior

The implementation is in [`src/workflow.ts`](../../src/workflow.ts). The main sequence is:

1. Validate the scheduled timestamp, LinkedIn access token/member URN, LinkedIn API version, and configured feed URL list.
2. Derive the India date and morning/evening slot. Read the slot-specific marker and legacy once-daily marker. If either exists, return a skipped result without fetching feeds or posting.
3. Fetch configured feeds concurrently. Each feed fetch is a durable Workflow step with up to three retries and a 12-second fetch timeout.
4. Fail if every feed failed. Partial feed failure is logged and included in the successful run result; successful feeds may still provide stories.
5. Parse and select up to five unique articles published in the 24-hour window ending at the scheduled timestamp and not already present in the URL-hash index.
6. If eligible stories exist, generate AI Pulse copy. If at least one feed succeeded but there are no eligible, unposted stories, select an AI Interview Ladder topic instead. All-feed failure never becomes an interview fallback.
7. Publish the formatted post to LinkedIn. The publish step has **zero automatic retries** because an ambiguous timeout could mean LinkedIn accepted the post.
8. After a successful LinkedIn response, save the slot marker and content-specific state to KV.

Generation and validation for the AI Pulse are inside one retried step: an invalid model response fails the step and can trigger a new generation. Interview generation is a separate step; the body formatter validates its output before publishing.

Durable Workflow step results persist across retries/resumption. Avoid adding side effects to retried steps unless they are idempotent or safe to repeat.

## News feed and selection rules

Feed URLs are held in `AI_NEWS_FEEDS` in [`wrangler.jsonc`](../../wrangler.jsonc), currently:

1. TechCrunch AI
2. Hugging Face Blog
3. MIT Technology Review — AI
4. Google DeepMind Blog

[`src/feeds.ts`](../../src/feeds.ts) parses RSS, RDF, and Atom. It requires a title, parseable publication date, and HTTP(S) URL; removes URL fragments; normalizes basic markup/entities; drops entries explicitly categorized as sponsored, advertorial, advertisement, or paid content; removes duplicate URLs within a feed; sorts newest-first; and returns at most 50 entries per feed. `AI_NEWS_FEEDS` must be a JSON array containing 1–10 HTTPS URLs.

The Workflow then:

- keeps entries with `publishedAt > scheduledTime - 24 hours` and `publishedAt <= scheduledTime`;
- sorts newest-first and removes duplicate URLs across feeds;
- hashes each URL with SHA-256 and excludes hashes already in the KV article index;
- selects at most five stories.

News is preferred whenever one or more eligible, unposted stories exist. Each successful news publication records the selected URLs in the index, so the evening run will not repost those same articles. It can publish different newly eligible stories from the prior 24 hours.

## Post generation and output

### AI Pulse

[`src/workflow.ts`](../../src/workflow.ts) asks the model for one ordered JSON object per article, each with a concise story and exactly three hashtags. The Workers AI request also supplies a `guided_json` schema requiring the exact article count, story and hashtag fields, a maximum 220-character story, and exactly three hashtag strings. The response has a 1,000-token budget. Workers AI may return this constrained result as a JSON value rather than text, so the workflow serializes structured responses before passing them to the normal parser. The schema constrains generation but does not replace validation: [`src/post.ts`](../../src/post.ts) parses raw JSON or extracts a JSON array when Workers AI surrounds it with prose/fences; it then checks item count and story text. It normalizes missing `#` prefixes, surrounding whitespace, and spaces or hyphens within a hashtag, logging the affected story and hashtag positions. It still rejects ambiguous or invalid tags and requires exactly three distinct hashtags per story after normalization.

The formatter supplies trusted article URLs itself rather than accepting model-provided links. It caps story points at 220 characters, shortens over-budget copy while preserving source URLs and hashtag groups, escapes LinkedIn's reserved text characters where required, and validates the final post against a 3,000-character limit.

Current repository output:

```text
AI Pulse | The Signals Shaping Tomorrow

• One crisp point about a specific story
https://publisher.example/story

• Another crisp story point
https://publisher.example/another-story

#StoryOneTag #StoryOneTagTwo #StoryOneTagThree
#StoryTwoTag #StoryTwoTagTwo #StoryTwoTagThree
```

Each story's source URL is on the line directly below it. The current uncommitted formatting change removes the former `Read the story:` label; keep this status in mind when comparing the working tree with the deployed version.

### AI Interview Ladder fallback

[`src/interview.ts`](../../src/interview.ts) contains the reviewed topic bank across LLM Concepts, AI System Design, AI Agents, Backend, and Evals. Each card has a stable ID, level, interview question, reviewed notes, hashtags, and internal references. The selector chooses the topic with the oldest recorded use (an unrecorded topic has timestamp `0`); ties resolve to the earlier card in the array.

The model is instructed to use only reviewed notes, return plain body text under 900 characters, and omit header, hashtags, citations, URLs, and sources. [`src/post.ts`](../../src/post.ts) adds the series header, `#AIInterviewLadder`, `#AICommunity`, and the selected topic's hashtags. The formatter strips generated hashtags, links, and source sections and enforces the body and final LinkedIn character limits.

## Workers KV state

All keys below share the configured `NEWS_DEDUPE` namespace:

| Key | Stored value | Retention and use |
| --- | --- | --- |
| `daily-publication-v2:YYYY-MM-DD:morning` | `news` or `interview:<topic-id>` | 90 days. Prevents a second publication in that India morning slot. |
| `daily-publication-v2:YYYY-MM-DD:evening` | `news` or `interview:<topic-id>` | 90 days. Separate from the morning guard, allowing both scheduled slots. |
| `daily-publication-v1:YYYY-MM-DD` | Legacy `news` or `interview:<topic-id>` marker | Read as a migration guard. If present, blocks both new slots for that India date. New code does not write this format. |
| `posted-article-digests-v1` | JSON object `{ "<sha256-url>": <scheduled-time-ms> }` | URL hashes older than 90 days are pruned on selection; updated after a successful news post. |
| `interview-ladder-topic-usage-v1` | JSON object `{ "<topic-id>": <scheduled-time-ms> }` | Tracks topic recency; updated after a successful fallback post. No expiry is set by current code. |

The slot-key helper is [`src/schedule.ts`](../../src/schedule.ts); its UTC+05:30 conversion and morning/evening mapping are covered by [`test/schedule.test.ts`](../../test/schedule.test.ts).

**KV is eventually consistent, not a transaction or atomic lock.** Two simultaneous triggers can both observe a missing guard and both publish. Do not trigger concurrent runs. A legacy marker is deliberately checked in addition to the slot marker so a schedule migration does not create an unintended second post on a date with an old daily marker.

## LinkedIn publishing and failure safety

The publisher in [`src/workflow.ts`](../../src/workflow.ts) sends `POST https://api.linkedin.com/rest/posts` with a bearer access token, configured member URN, API version, Rest.li protocol version, public visibility, and main-feed distribution. A successful response returns the `x-restli-id`; the workflow records KV state only after this step succeeds.

Secrets are configured as Cloudflare Worker secrets:

- `LINKEDIN_ACCESS_TOKEN`
- `LINKEDIN_PERSON_URN`

The API version is the non-secret `LINKEDIN_VERSION` variable. The LinkedIn token's required posting permission is `w_member_social`; refresh is a manual operational responsibility.

A successful HTTP response means LinkedIn accepted the request; it does not prove that the rendered public post contains the intended text. After any ambiguous timeout/error, inspect LinkedIn before retrying. Do not clear KV guards or article/topic history casually: doing so can allow duplicate public posts or stories.

## Configuration and operations

Required bindings and values are declared in [`wrangler.jsonc`](../../wrangler.jsonc):

- `AI` — native Workers AI binding
- `DAILY_AI_NEWS` — Workflow binding for `linkedin-ai-news-digest`
- `NEWS_DEDUPE` — the existing KV namespace
- `AI_NEWS_FEEDS` and `LINKEDIN_VERSION` — non-secret variables
- LinkedIn token and author URN — secret bindings

Useful repository commands:

```sh
npm test
npm run check
npx wrangler deploy --dry-run
npx wrangler workflows instances list linkedin-ai-news-digest
npx wrangler workflows instances describe linkedin-ai-news-digest <instance-id>
```

`npm run check` regenerates Wrangler binding types and runs TypeScript. `npx wrangler deploy` changes production configuration/code and should only be used when deployment is intended. A manual Workflow trigger can create a public post; first inspect the slot marker and recent LinkedIn activity.

## Repository map

| Path | Responsibility |
| --- | --- |
| [`wrangler.jsonc`](../../wrangler.jsonc) | Worker bindings, Workflow, variables, and UTC Cron Triggers. |
| [`src/index.ts`](../../src/index.ts) | Worker scheduled handler; starts Workflow with trigger time. |
| [`src/workflow.ts`](../../src/workflow.ts) | Durable orchestration, feed filtering, generation, publishing, and KV writes. |
| [`src/feeds.ts`](../../src/feeds.ts) | RSS/RDF/Atom parsing and feed URL validation. |
| [`src/schedule.ts`](../../src/schedule.ts) | India date/slot and publication-key calculation. |
| [`src/interview.ts`](../../src/interview.ts) | Reviewed fallback topic bank, validation, rotation, and prompt. |
| [`src/post.ts`](../../src/post.ts) | AI output validation and final LinkedIn post formatters. |
| [`src/types.ts`](../../src/types.ts) | Workflow payload and secret environment types. |
| [`test/`](../../test) | Unit tests for feeds, topic selection, formatting, and schedule keys. |
| [`docs/arch/`](.) | Architecture, implementation notes, and historical feature plans. |

## Tests and architectural invariants

The current test suite covers feed parsing/validation, topic-bank shape and rotation, post formatting/limits/invalid AI output, and distinct morning/evening keys. Run `npm test` and `npx tsc --noEmit` after implementation changes.

Preserve these invariants unless a deliberate behavior change is requested:

1. News takes precedence; fallback content is allowed only when at least one feed succeeded and no eligible unposted stories remain.
2. Every AI Pulse point maps by position to its source article URL; the application—not the model—owns the URL.
3. Each AI Pulse item has exactly three distinct hashtags; hashtag groups stay associated with their story and appear in the footer.
4. Morning and evening use different slot markers; a legacy date marker blocks both.
5. A story hash or topic-use timestamp is written only after LinkedIn confirms publication.
6. The LinkedIn POST is not automatically retried; check the account before retrying an ambiguous outcome.
7. KV does not provide atomic locking. Avoid simultaneous production triggers.
8. Never put LinkedIn credentials or Cloudflare API tokens in source, docs, or logs.

## Document guide

- [`v0.md`](./v0.md) is a historical record of the once-daily, news-only baseline; it is not the current runtime specification.
- [`AI-INTERVIEW-LADDER-PLAN.md`](./AI-INTERVIEW-LADDER-PLAN.md) records the fallback design and links back here for current operational behavior.
- [`AI-INTERVIEW-LADDER-TOPIC-EXPANSION-PLAN.md`](./AI-INTERVIEW-LADDER-TOPIC-EXPANSION-PLAN.md) records the reviewed topic expansion; implementation lives in `src/interview.ts`.
