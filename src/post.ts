import type { FeedArticle } from "./feeds";
import type { InterviewTopic } from "./interview";

const LINKEDIN_POST_LIMIT = 3000;
const NEWS_STORY_LIMIT = 220;
const INTERVIEW_DRAFT_LIMIT = 900;
const POST_HEADER = "AI Pulse | The Signals Shaping Tomorrow";
const INTERVIEW_POST_HEADER = "AI Interview Ladder | From Fundamentals to Frontiers";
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

interface NewsStoryDraft {
  story: string;
  hashtags: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function serializeNewsDraft(response: unknown): string {
  if (typeof response === "string") return response;
  if (response === null || typeof response !== "object") {
    throw new Error("Workers AI did not return text or structured JSON for the news stories.");
  }

  const serialized = JSON.stringify(response);
  if (typeof serialized !== "string") {
    throw new Error("Workers AI did not return text or structured JSON for the news stories.");
  }
  return serialized;
}

function findNewsArray(draft: string): unknown[] {
  for (let start = 0; start < draft.length; start += 1) {
    if (draft[start] !== "[") continue;

    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let end = start; end < draft.length; end += 1) {
      const character = draft[end];
      if (inString) {
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === '"') inString = false;
        continue;
      }

      if (character === '"') inString = true;
      else if (character === "[") depth += 1;
      else if (character === "]") {
        depth -= 1;
        if (depth !== 0) continue;

        try {
          const parsed: unknown = JSON.parse(draft.slice(start, end + 1));
          if (Array.isArray(parsed)) return parsed;
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
        }
        break;
      }
    }
  }

  throw new Error("Workers AI did not return valid JSON for the news stories.");
}

function parseNewsDraft(draft: string, expectedStories: number): NewsStoryDraft[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(draft);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    parsed = findNewsArray(draft);
  }
  if (!Array.isArray(parsed) || parsed.length !== expectedStories) {
    throw new Error(`Workers AI must return exactly ${expectedStories} news stories.`);
  }

  return parsed.map((candidate, index) => {
    if (!isRecord(candidate)) {
      throw new Error(`Workers AI returned an invalid news story at position ${index + 1}.`);
    }

    if (typeof candidate.story !== "string") {
      throw new Error(`Workers AI returned an invalid news story at position ${index + 1}.`);
    }
    const story = cleanDraft(candidate.story).replace(/\s+/g, " ").trim();
    if (!story || /https?:\/\//i.test(story)) {
      throw new Error(`Workers AI returned empty text or a URL in news story ${index + 1}.`);
    }
    if (!Array.isArray(candidate.hashtags) || candidate.hashtags.length !== 3) {
      throw new Error(`Workers AI must return exactly three hashtags for news story ${index + 1}.`);
    }

    const hashtags: string[] = [];
    for (const [tagIndex, tag] of candidate.hashtags.entries()) {
      if (typeof tag !== "string") {
        throw new Error(`Workers AI returned invalid hashtag ${tagIndex + 1} for news story ${index + 1}.`);
      }
      const trimmed = tag.trim();
      if (!/^#?[\p{L}\p{N}_]+(?:[ -]+[\p{L}\p{N}_]+)*$/u.test(trimmed)) {
        throw new Error(`Workers AI returned invalid hashtag ${tagIndex + 1} for news story ${index + 1}.`);
      }
      const normalized = `#${trimmed.replace(/^#/, "").replace(/[ -]+/g, "")}`;
      if (normalized !== tag) {
        console.warn("Normalized an AI-generated news hashtag.", {
          storyIndex: index + 1,
          hashtagIndex: tagIndex + 1
        });
      }
      hashtags.push(normalized);
    }
    if (new Set(hashtags.map((tag) => tag.toLowerCase())).size !== 3) {
      throw new Error(`Workers AI returned duplicate hashtags for news story ${index + 1}.`);
    }

    return { story, hashtags };
  });
}

export function buildPost(draft: string, articles: FeedArticle[]): string {
  if (articles.length === 0) throw new Error("Cannot build a news post without source articles.");
  const stories = parseNewsDraft(draft, articles.length);
  const prefix = escapeLinkedInLittleText(`${POST_HEADER}\n\n`);
  const footer = `\n\n${stories.map(({ hashtags }) => hashtags.join(" ")).join("\n")}`;
  const fixedContent = articles
    .map(({ url }) => `• \n${url}`)
    .join("\n\n");
  const availableStoryCharacters =
    LINKEDIN_POST_LIMIT -
    Array.from(prefix).length -
    Array.from(fixedContent).length -
    Array.from(footer).length;
  if (availableStoryCharacters < stories.length) {
    throw new Error("News source links and hashtags exceed LinkedIn's 3,000-character limit.");
  }

  const storyBudget = Math.min(
    NEWS_STORY_LIMIT,
    Math.floor(availableStoryCharacters / stories.length)
  );
  const entries = stories.map(({ story }, index) => {
    const fittedStory = fitDraftToBudget(story, storyBudget);
    if (fittedStory !== story) {
      console.warn("Generated AI news story exceeded its character budget and was shortened.", {
        storyIndex: index + 1
      });
    }
    return `• ${escapeLinkedInLittleText(fittedStory)}\n${articles[index].url}`;
  });
  const post = `${prefix}${entries.join("\n\n")}${footer}`;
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
