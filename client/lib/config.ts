export const GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_GRAPHQL_URL?.trim() || "http://localhost:4000/graphql";

export const IS_CONFIGURED_GRAPHQL_URL = Boolean(process.env.NEXT_PUBLIC_GRAPHQL_URL?.trim());
