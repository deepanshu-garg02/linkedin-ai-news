import { XMLParser } from "fast-xml-parser";

export interface FeedArticle {
  title: string;
  url: string;
  description: string;
  publishedAt: number;
}

type XmlRecord = Record<string, unknown>;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  parseTagValue: false,
  trimValues: true
});

function asRecord(value: unknown): XmlRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as XmlRecord
    : {};
}

function asArray(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function text(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  const record = asRecord(value);
  return typeof record["#text"] === "string" ? record["#text"] : "";
}

function articleUrl(item: XmlRecord): string {
  const links = asArray(item.link).map(asRecord);
  const alternate = links.find((link) => {
    const relation = text(link["@_rel"]);
    return !relation || relation === "alternate";
  });
  const href = text(alternate?.["@_href"]);
  const rawUrl = href || text(item.link) || text(item.guid) || text(item.id);

  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    url.hash = "";
    return url.toString();
  } catch {
    return "";
  }
}

function plainText(value: unknown): string {
  return text(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 500);
}

function isSponsored(item: XmlRecord): boolean {
  return asArray(item.category).some((category) =>
    /\b(?:sponsored|advertorial|advertisement|paid content)\b/i.test(text(category))
  );
}

function toArticle(value: unknown): FeedArticle | undefined {
  const item = asRecord(value);
  const url = articleUrl(item);
  const title = plainText(item.title).slice(0, 200);
  const date = text(item.pubDate) || text(item.published) || text(item.updated) || text(item.date);
  const publishedAt = Date.parse(date);

  if (!url || !title || !Number.isFinite(publishedAt) || isSponsored(item)) return undefined;

  return {
    title,
    url,
    description: plainText(item.description) || plainText(item.summary) || plainText(item.encoded),
    publishedAt
  };
}

export function parseFeed(xml: string): FeedArticle[] {
  const root = asRecord(parser.parse(xml));
  let rawItems: unknown[];

  if (root.rss) {
    rawItems = asArray(asRecord(asRecord(root.rss).channel).item);
  } else if (root.RDF) {
    rawItems = asArray(asRecord(root.RDF).item);
  } else if (root.feed) {
    rawItems = asArray(asRecord(root.feed).entry);
  } else {
    throw new Error("Feed XML has no RSS, RDF, or Atom root.");
  }

  const seen = new Set<string>();
  const articles: FeedArticle[] = [];

  for (const rawItem of rawItems) {
    const article = toArticle(rawItem);
    if (!article || seen.has(article.url)) continue;
    seen.add(article.url);
    articles.push(article);
  }

  return articles.sort((left, right) => right.publishedAt - left.publishedAt).slice(0, 50);
}

export function parseFeedUrls(value: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("AI_NEWS_FEEDS must be a JSON array of feed URLs.");
  }

  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 10) {
    throw new Error("AI_NEWS_FEEDS must contain between 1 and 10 feed URLs.");
  }

  const urls = parsed.map((candidate) => {
    if (typeof candidate !== "string") {
      throw new Error("Every AI_NEWS_FEEDS entry must be a URL string.");
    }

    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      throw new Error(`Invalid feed URL: ${candidate}`);
    }

    if (url.protocol !== "https:") {
      throw new Error(`Feed URL must use HTTPS: ${candidate}`);
    }

    return url.toString();
  });

  return [...new Set(urls)];
}
