import type { FeedArticle } from "./feeds";
import type { InterviewTopic } from "./interview";

const LINKEDIN_POST_LIMIT = 3000;
const INTERVIEW_DRAFT_LIMIT = 900;
const POST_HEADER = "AI Pulse | The Signals Shaping Tomorrow";
const INTERVIEW_POST_HEADER = "AI Interview Ladder | From Fundamentals to Frontiers";
const FALLBACK_HASHTAGS = ["#AI", "#ArtificialIntelligence", "#TechNews"];
const INTERVIEW_SERIES_HASHTAGS = ["#AIInterviewLadder", "#AICommunity"];
const LINKEDIN_LITTLE_RESERVED_CHARACTERS = new Set([
  "|", "{", "}", "@", "[", "]", "(", ")", "<", ">", "#", "\\", "*", "_", "~"
]);

function escapeLinkedInLittleText(text: string): string {
  return Array.from(text, (character) =>
    LINKEDIN_LITTLE_RESERVED_CHARACTERS.has(character) ? `\\${character}` : character
  ).join("");
}

function cleanDraft(draft: string): string {
  return draft
    .replace(/^\s{0,3}#{1,6}\s*(?:linkedin\s+)?post\s*$/gim, "")
    .replace(/\b(?:source links|sources?|links)\s+(?:(?:will|are)\s+)?(?:be\s+)?(?:appended|added|included)(?:\s+(?:separately|below))?\.?/gi, "")
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function validatePost(post: string): string {
  if (Array.from(post).length > LINKEDIN_POST_LIMIT) {
    throw new Error("Generated post exceeds LinkedIn's 3,000-character limit.");
  }
  return post;
}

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

  const body = cleanDraft(draft);
  if (!body) throw new Error("Workers AI returned an empty draft.");

  const sources = articles.map(({ title, url }) => `- ${title}\n  ${url}`).join("\n");
  const commentary = escapeLinkedInLittleText(
    `${POST_HEADER}\n\n${body}\n\nSources:\n${sources}\n\n`
  );
  const post = `${commentary}${hashtags.join(" ")}`;
  return validatePost(post);
}

export function buildInterviewPost(draft: string, topic: InterviewTopic): string {
  const body = cleanDraft(draft)
    .replace(/(?:^|\n)\s*(?:sources?|references?)\s*:[\s\S]*$/i, "")
    .replace(/https?:\/\/\S+/gi, "")
    .trim();
  if (!body) throw new Error("Workers AI returned an empty interview draft.");
  if (Array.from(body).length > INTERVIEW_DRAFT_LIMIT) {
    throw new Error("AI Interview Ladder draft exceeds 900 characters.");
  }

  const hashtags = [...new Set([...INTERVIEW_SERIES_HASHTAGS, ...topic.hashtags])];
  if (
    hashtags.length < 3 ||
    hashtags.length > 5 ||
    hashtags.some((hashtag) => !/^#[\p{L}\p{N}_]+$/u.test(hashtag))
  ) {
    throw new Error(`Interview topic "${topic.id}" has an invalid hashtag set.`);
  }

  const commentary = escapeLinkedInLittleText(`${INTERVIEW_POST_HEADER}\n\n${body}\n\n`);
  return validatePost(`${commentary}${hashtags.join(" ")}`);
}
