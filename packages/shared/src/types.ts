import type { POST_STATUSES, PLATFORMS } from "./constants";

export type Platform = (typeof PLATFORMS)[number];
export type PostStatus = (typeof POST_STATUSES)[number];

export type PostContent = {
  body: string;
  hashtags?: string[];
  link?: string;
  firstComment?: string;
};

export type PublishPayload = {
  body: string;
  mediaUrls?: string[];
  link?: string;
  firstComment?: string;
};

export type PublishResult = {
  platformPostId: string;
  permalink?: string;
};
