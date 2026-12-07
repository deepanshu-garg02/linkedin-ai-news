import type { FeedArticle } from "./feeds";
import type { InterviewTopic } from "./interview";

const LINKEDIN_POST_LIMIT = 3000;
const NEWS_DRAFT_LIMIT = 900;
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

function linkedInTextLength(text: string): number {
  return Array.from(text).reduce(
    (length, character) =>
      length + (LINKEDIN_LITTLE_RESERVED_CHARACTERS.has(character) ? 2 : 1),
    0
  );
}

function fitDraftToBudget(draft: string, maxCharacters: number): string {
  if (linkedInTextLength(draft) <= maxCharacters) return draft;

  const characters = Array.from(draft);
  let length = 0;
  let end = 0;
  for (; end < characters.length; end += 1) {
    const characterLength = LINKEDIN_LITTLE_RESERVED_CHARACTERS.has(characters[end]) ? 2 : 1;
    if (length + characterLength > maxCharacters - 1) break;
    length += characterLength;
  }

  const fittingText = characters.slice(0, end).join("");
  const sentenceEnd = Math.max(
    fittingText.lastIndexOf(". "),
    fittingText.lastIndexOf("! "),
    fittingText.lastIndexOf("? "),
    fittingText.lastIndexOf(".\n"),
    fittingText.lastIndexOf("!\n"),
    fittingText.lastIndexOf("?\n")
  );
  const minimumSentenceLength = Math.floor(fittingText.length * 0.6);
  const boundary = sentenceEnd >= minimumSentenceLength
    ? sentenceEnd + 1
    : fittingText.lastIndexOf(" ");
  const excerpt = (boundary > 0 ? fittingText.slice(0, boundary) : fittingText).trimEnd();
  return `${excerpt}…`;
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
  const prefix = escapeLinkedInLittleText(`${POST_HEADER}\n\n`);
  const suffix = escapeLinkedInLittleText(`\n\nSources:\n${sources}\n\n`) + hashtags.join(" ");
  const availableBodyCharacters =
    LINKEDIN_POST_LIMIT - Array.from(prefix).length - Array.from(suffix).length;
  if (availableBodyCharacters < 1) {
    throw new Error("LinkedIn source links and post metadata exceed the 3,000-character limit.");
  }

  const bodyBudget = Math.min(NEWS_DRAFT_LIMIT, availableBodyCharacters);
  const fittedBody = fitDraftToBudget(body, bodyBudget);
  if (fittedBody !== body) {
    console.warn("Generated AI news draft exceeded its character budget and was shortened.");
  }
  const post = `${prefix}${escapeLinkedInLittleText(fittedBody)}${suffix}`;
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
