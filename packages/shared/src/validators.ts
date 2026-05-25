import { PLATFORMS, POST_STATUSES } from "./constants";

export function isValidPlatform(value: string): boolean {
  return (PLATFORMS as readonly string[]).includes(value);
}

export function isValidPostStatus(value: string): boolean {
  return (POST_STATUSES as readonly string[]).includes(value);
}

/** Platform character limits (approximate). */
export const PLATFORM_LIMITS: Record<string, number> = {
  x: 280,
  linkedin: 3000,
  instagram: 2200,
  facebook: 63206,
};

export function validateCaption(platform: string, body: string): string | null {
  const limit = PLATFORM_LIMITS[platform];
  if (limit && body.length > limit) {
    return `Caption exceeds ${limit} characters for ${platform}`;
  }
  return null;
}
