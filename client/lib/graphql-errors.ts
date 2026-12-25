export interface ParsedGraphQLError {
  title: string;
  message: string;
  code?: string;
  isUnauthenticated: boolean;
  isNetworkError: boolean;
}

type ErrorLike = {
  message?: string;
  errors?: Array<{ message?: string; extensions?: { code?: unknown } }>;
  graphQLErrors?: Array<{ message?: string; extensions?: { code?: unknown } }>;
  networkError?: unknown;
  cause?: unknown;
};

export function parseApolloError(
  error: unknown,
  fallback = "Something went wrong while contacting the server."
): ParsedGraphQLError {
  if (!error || typeof error !== "object") {
    return {
      title: "Request failed",
      message: fallback,
      isUnauthenticated: false,
      isNetworkError: false,
    };
  }

  const err = error as ErrorLike;
  const gqlErrors = Array.isArray(err.errors)
    ? err.errors
    : Array.isArray(err.graphQLErrors)
      ? err.graphQLErrors
      : [];

  if (gqlErrors.length > 0) {
    const first = gqlErrors[0];
    const code = typeof first.extensions?.code === "string" ? first.extensions.code : undefined;
    const isUnauthenticated = code === "UNAUTHENTICATED";
    return {
      title: isUnauthenticated ? "Authentication required" : "GraphQL error",
      message: first.message?.trim() || fallback,
      code,
      isUnauthenticated,
      isNetworkError: false,
    };
  }

  const message = typeof err.message === "string" ? err.message.trim() : "";
  const looksLikeNetwork =
    Boolean(err.networkError) ||
    /failed to fetch|networkerror|load failed|fetch failed|econnrefused/i.test(message);

  if (looksLikeNetwork) {
    return {
      title: "Cannot reach SkillPilot API",
      message:
        "Check that the Apollo Server is running and allows credentials from this origin.",
      isUnauthenticated: false,
      isNetworkError: true,
    };
  }

  const looksLikeUnauthenticated = /sign in first|unauthenticated/i.test(message);

  return {
    title: looksLikeUnauthenticated ? "Authentication required" : "Request failed",
    message: message || fallback,
    isUnauthenticated: looksLikeUnauthenticated,
    isNetworkError: false,
  };
}
