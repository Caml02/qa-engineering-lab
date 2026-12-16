/**
 * The project ID and dataset are public identifiers, not secrets. The Studio never needs a token:
 * editors sign in with their own Sanity account. Never put a token in a SANITY_STUDIO_* variable,
 * because those are bundled into the deployed Studio.
 */
export const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "yyozgzxl";
export const dataset = process.env.SANITY_STUDIO_DATASET || "production";
