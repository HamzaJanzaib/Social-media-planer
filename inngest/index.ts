import { serve } from "inngest/next";
import { inngest } from "./client";
import { publishPost } from "./functions/publish-post";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [publishPost],
});
