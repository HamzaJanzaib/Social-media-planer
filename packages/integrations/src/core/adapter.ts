import type { PublishPayload, PublishResult } from "./types";

/** Contract for all social platform adapters. */
export interface SocialAdapter {
  readonly platform: string;
  publishPost(
    accessToken: string,
    accountId: string,
    payload: PublishPayload
  ): Promise<PublishResult>;
  refreshToken?(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresAt?: number;
  }>;
}
