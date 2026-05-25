import type { PublishPayload, PublishResult } from "@socialos/shared";

export type { PublishPayload, PublishResult };

export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "x"
  | "tiktok"
  | "youtube"
  | "pinterest";

export type AdapterErrorCode =
  | "RATE_LIMITED"
  | "TOKEN_EXPIRED"
  | "POLICY_VIOLATION"
  | "TRANSIENT"
  | "UNKNOWN";

export class AdapterError extends Error {
  constructor(
    public code: AdapterErrorCode,
    message: string,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = "AdapterError";
  }
}
