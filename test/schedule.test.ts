import { describe, expect, it } from "vitest";
import { publicationKeysForScheduledTime } from "../src/schedule";

describe("publicationKeysForScheduledTime", () => {
  it("uses separate guards for the 8:30 AM and 8:30 PM India runs", () => {
    const morning = publicationKeysForScheduledTime(
      Date.parse("2026-12-10T03:00:00Z")
    );
    const evening = publicationKeysForScheduledTime(
      Date.parse("2026-12-10T15:00:00Z")
    );

    expect(morning).toEqual({
      publicationKey: "daily-publication-v2:2026-12-10:morning",
      legacyPublicationKey: "daily-publication-v1:2026-12-10",
      slot: "morning"
    });
    expect(evening).toEqual({
      publicationKey: "daily-publication-v2:2026-12-10:evening",
      legacyPublicationKey: "daily-publication-v1:2026-12-10",
      slot: "evening"
    });
    expect(morning.publicationKey).not.toBe(evening.publicationKey);
  });
});
