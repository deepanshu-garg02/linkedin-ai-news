# Daily LinkedIn AI news automation

Cloudflare Worker + Workflow that fetches RSS/Atom feeds, selects stories published in the previous 24 hours, drafts a sourced post with Workers AI (`@cf/meta/llama-4-scout-17b-16e-instruct`), and publishes it to a LinkedIn member account. Posts open with “AI Pulse | The Signals Shaping Tomorrow” and end with three to five relevant hashtags. Hashed article URLs are deduplicated in a Workers KV index for 90 days.

Current sources cover technology journalism and research: TechCrunch AI, Hugging Face, MIT Technology Review AI, and Google DeepMind. Feed entries explicitly categorized as sponsored or advertorial are skipped.

The Worker runs daily at **03:00 UTC (08:30 IST)**. It is separate from the portfolio's static Cloudflare Pages site.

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
- Hashed article URLs are checked and written using one KV index. KV is eventually consistent, so it is suitable for the single daily schedule but is not a transactional lock for simultaneous runs.
- Feed failures are logged and included in the Workflow result. The run continues if at least one source is available; if all feeds fail, the Workflow fails instead of publishing an empty post.
- A run with no eligible, unposted stories completes without publishing.
- Use `npx wrangler workflows instances list linkedin-ai-news-digest` to inspect Workflow runs.
