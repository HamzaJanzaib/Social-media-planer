import type { SocialAdapter } from "./core/adapter";
import { createStubAdapter } from "./core/stub-adapter";
import { createMetaAdapter } from "./meta";
import { createLinkedInAdapter } from "./linkedin";
import { createXAdapter } from "./x";
import { createTikTokAdapter } from "./tiktok";
import { createYouTubeAdapter } from "./youtube";

export type SupportedPlatform =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "x"
  | "tiktok"
  | "youtube"
  | "pinterest";

export function getAdapter(platform: string): SocialAdapter {
  switch (platform) {
    case "instagram":
      return createMetaAdapter("instagram");
    case "facebook":
      return createMetaAdapter("facebook");
    case "linkedin":
      return createLinkedInAdapter();
    case "x":
      return createXAdapter();
    case "tiktok":
      return createTikTokAdapter();
    case "youtube":
      return createYouTubeAdapter();
    case "pinterest":
      return createStubAdapter(platform);
    default:
      return createStubAdapter(platform);
  }
}
