"use client";

import { useCallback } from "react";
import { useApolloClient } from "@apollo/client/react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { ME_QUERY } from "@/features/auth/auth.graphql";
import type { AuthUser, MeQueryData } from "@/features/auth/auth.types";
import { sessionRejected, sessionResolved } from "@/features/auth/auth-slice";
import { parseApolloError, type ParsedGraphQLError } from "@/lib/graphql-errors";

export interface AuthStateView {
  user: AuthUser | null;
  loading: boolean;
  error: ParsedGraphQLError | null;
  isAuthenticated: boolean;
  refetchMe: () => Promise<AuthUser | null>;
}

export function useAuth(): AuthStateView {
  const client = useApolloClient();
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((state) => state.auth);

  const refetchMe = useCallback(async () => {
    try {
      const result = await client.query<MeQueryData>({ query: ME_QUERY, fetchPolicy: "network-only" });
      const nextUser = result.data?.me ?? null;
      dispatch(sessionResolved(nextUser));
      return nextUser;
    } catch (requestError) {
      dispatch(sessionRejected(parseApolloError(requestError, "Unable to verify session status.")));
      throw requestError;
    }
  }, [client, dispatch]);

  return { user, loading, error, isAuthenticated: Boolean(user), refetchMe };
}
