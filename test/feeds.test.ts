import { describe, expect, it } from "vitest";
import { parseFeed, parseFeedUrls } from "../src/feeds";

describe("parseFeed", () => {
  it("parses RSS entries, decodes entities, and drops invalid or sponsored entries", () => {
    const articles = parseFeed(`
      <rss version="2.0"><channel>
        <item>
          <title>New &amp; useful</title>
          <link>https://example.com/story</link>
          <description><![CDATA[AI &amp; research <b>update</b>]]></description>
          <pubDate>Sat, 05 Dec 2026 10:00:00 GMT</pubDate>
        </item>
        <item><title>No date</title><link>https://example.com/no-date</link></item>
        <item><title>Unsafe URL</title><link>javascript:alert(1)</link><pubDate>Sat, 05 Dec 2026 10:00:00 GMT</pubDate></item>
        <item>
          <title>Sponsored report</title>
          <link>https://example.com/sponsored</link>
          <pubDate>Sat, 05 Dec 2026 10:00:00 GMT</pubDate>
          <category>sponsored</category>
        </item>
      </channel></rss>
    `);

    expect(articles).toHaveLength(1);
    expect(articles[0]).toMatchObject({
      title: "New & useful",
      url: "https://example.com/story",
      description: "AI & research update",
      publishedAt: Date.parse("Sat, 05 Dec 2026 10:00:00 GMT")
    });
  });

  it("parses Atom alternate links and removes duplicate article URLs", () => {
    const articles = parseFeed(`
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry>
          <title>Atom story</title>
          <link rel="alternate" href="https://example.com/atom#section"/>
          <updated>2026-12-05T10:00:00Z</updated>
          <summary>Summary text</summary>
        </entry>
        <entry>
          <title>Duplicate</title>
          <link href="https://example.com/atom"/>
          <published>2026-12-05T09:00:00Z</published>
        </entry>
      </feed>
    `);

    expect(articles).toHaveLength(1);
    expect(articles[0].url).toBe("https://example.com/atom");
  });
});

describe("parseFeedUrls", () => {
  it("requires HTTPS feed URLs and rejects malformed configuration", () => {
    expect(parseFeedUrls('["https://example.com/feed.xml"]')).toEqual([
      "https://example.com/feed.xml"
    ]);
    expect(() => parseFeedUrls('["http://example.com/feed.xml"]')).toThrow("must use HTTPS");
    expect(() => parseFeedUrls("not json")).toThrow("JSON array");
  });
});
