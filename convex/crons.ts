import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.daily(
  "analytics rollup",
  { hourUTC: 2, minuteUTC: 0 },
  internal.analytics.rollupAllOrgs
);

crons.weekly(
  "weekly analytics reports",
  { dayOfWeek: "monday", hourUTC: 8, minuteUTC: 0 },
  internal.reports.sendDueReports,
  { frequency: "weekly" }
);

crons.monthly(
  "monthly analytics reports",
  { day: 1, hourUTC: 8, minuteUTC: 0 },
  internal.reports.sendDueReports,
  { frequency: "monthly" }
);

crons.daily(
  "token expiry check",
  { hourUTC: 3, minuteUTC: 30 },
  internal.tokens.refreshExpiring
);

crons.daily(
  "oauth token refresh",
  { hourUTC: 4, minuteUTC: 0 },
  internal.tokens.refreshOAuthTokens
);

crons.daily(
  "post metrics sync",
  { hourUTC: 5, minuteUTC: 0 },
  internal.metrics.syncPublished
);

export default crons;
