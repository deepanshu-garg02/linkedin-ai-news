# Daily LinkedIn AI news automation

Cloudflare Worker + Workflow that fetches RSS/Atom feeds, selects stories published in the previous 24 hours, drafts a sourced post with Workers AI (`@cf/meta/llama-4-scout-17b-16e-instruct`), and publishes it to a LinkedIn member account. If feeds are available but there is no eligible news, it can instead publish a reviewed AI interview topic from the “AI Interview Ladder” series. News posts open with “AI Pulse | The Signals Shaping Tomorrow”; interview posts use “AI Interview Ladder | From Fundamentals to Frontiers.” Hashed article URLs are deduplicated in a Workers KV index for 90 days.

Current sources cover technology journalism and research: TechCrunch AI, Hugging Face, MIT Technology Review AI, and Google DeepMind. Feed entries explicitly categorized as sponsored or advertorial are skipped.

The Worker runs twice daily at **03:00 and 15:00 UTC (08:30 AM and 08:30 PM IST)**. It is separate from the portfolio's static Cloudflare Pages site.

See the self-contained [architecture and handoff guide](./docs/arch/README.md) for the complete workflow, KV state, failure behavior, and repository map.

## Configure and deploy

1. Install Node.js, then run `npm install` in this directory.
2. Create the KV namespace and replace the placeholder `id` in `wrangler.jsonc`:

   ```sh
   npx wrangler kv namespace create NEWS_DEDUPE
   ```

3. Review the RSS sources in `AI_NEWS_FEEDS` in `wrangler.jsonc`. It must be a JSON array of HTTPS URLs.
4. Add the LinkedIn OAuth access token and member URN as Worker secrets:

   ```sh
   npx wrangler secret put LINKEDIN_ACCESS_TOKEN
   npx wrangler secret put LINKEDIN_PERSON_URN
   ```

   The token must have permission to publish member posts (`w_member_social`). LinkedIn may require app review/approval for this permission. The token must be refreshed manually when it expires.
5. Check and test, then deploy:

   ```sh
   npm test
   npm run check
   npx wrangler deploy
   ```

The Workers AI binding and Workflow are declared in `wrangler.jsonc`. `LINKEDIN_VERSION` is also configured there; keep it on a currently supported LinkedIn API version.

## Operational notes

- The LinkedIn publish step is deliberately configured for a single attempt. If the request times out or returns an error, inspect the LinkedIn account before manually retrying; the remote API may have accepted a request whose response was lost.
- Hashed article URLs, interview-topic rotation, and per-slot publication markers are stored in Workers KV. The morning and evening runs have separate guards, while a legacy day marker blocks both slots for that date during the schedule transition. KV is eventually consistent and is not a transactional lock for simultaneous runs; avoid concurrent manual triggers.
- Feed failures are logged and included in the Workflow result. The run continues if at least one source is available; if all feeds fail, the Workflow fails instead of publishing an empty post.
- AI Pulse news is formatted as one crisp point per selected article, followed directly by its source URL on the next line. Each point gets three relevant hashtags, grouped in the footer in the same order as the stories.
- When at least one feed succeeds but there are no eligible, unposted stories, the Workflow drafts an interview explainer from the reviewed topic bank. If all feeds fail, it does not use this fallback.
- The AI Interview Ladder topic bank is in `src/interview.ts`. It curates concepts across five pillars—LLM Concepts, AI System Design, AI Agents, Backend, and Evals—including retrieval, MoE, RoPE, inference, privacy, and multi-agent patterns. Topics are grounded in reviewed notes and references; overlapping concepts are merged rather than duplicated. Each fallback post includes the series tag, a broad AI community tag, and topic-specific hashtags.
- Use `npx wrangler workflows instances list linkedin-ai-news-digest` to inspect Workflow runs.
