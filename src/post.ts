import type { FeedArticle } from "./feeds";

const LINKEDIN_POST_LIMIT = 3000;
const POST_HEADER = "AI Pulse | The Signals Shaping Tomorrow";
const FALLBACK_HASHTAGS = ["#AI", "#ArtificialIntelligence", "#TechNews"];

export function buildPost(draft: string, articles: FeedArticle[]): string {
  const generatedHashtags = [...draft.matchAll(/#[\p{L}\p{N}_]+/gu)].map(([tag]) => tag);
  const hashtags: string[] = [];
  const seenHashtags = new Set<string>();

  for (const hashtag of generatedHashtags) {
    const normalized = hashtag.toLowerCase();
    if (seenHashtags.has(normalized)) continue;
    seenHashtags.add(normalized);
    hashtags.push(hashtag);
    if (hashtags.length === 5) break;
  }
  for (const hashtag of FALLBACK_HASHTAGS) {
    if (hashtags.length >= 3) break;
    const normalized = hashtag.toLowerCase();
    if (seenHashtags.has(normalized)) continue;
    seenHashtags.add(normalized);
    hashtags.push(hashtag);
  }

  const body = draft
    .replace(/^\s{0,3}#{1,6}\s*(?:linkedin\s+)?post\s*$/gim, "")
    .replace(/\b(?:source links|sources?|links)\s+(?:(?:will|are)\s+)?(?:be\s+)?(?:appended|added|included)(?:\s+(?:separately|below))?\.?/gi, "")
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!body) throw new Error("Workers AI returned an empty draft.");

  const sources = articles.map(({ title, url }) => `- ${title}\n  ${url}`).join("\n");
  const post = `${POST_HEADER}\n\n${body}\n\nSources:\n${sources}\n\n${hashtags.join(" ")}`;
  if (Array.from(post).length > LINKEDIN_POST_LIMIT) {
    throw new Error("Generated post exceeds LinkedIn's 3,000-character limit.");
  }
  return post;
}
