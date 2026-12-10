const INDIA_UTC_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

export interface PublicationKeys {
  publicationKey: string;
  legacyPublicationKey: string;
  slot: "morning" | "evening";
}

export function publicationKeysForScheduledTime(scheduledTime: number): PublicationKeys {
  const indiaTime = new Date(scheduledTime + INDIA_UTC_OFFSET_MS);
  const day = indiaTime.toISOString().slice(0, 10);
  const slot = indiaTime.getUTCHours() < 12 ? "morning" : "evening";

  return {
    publicationKey: `daily-publication-v2:${day}:${slot}`,
    legacyPublicationKey: `daily-publication-v1:${day}`,
    slot
  };
}
