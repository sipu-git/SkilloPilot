"use client";

import { useEffect, type ReactNode } from "react";
import { useQuery } from "@apollo/client/react";
import { ME_QUERY } from "@/features/auth/auth.graphql";
import type { MeQueryData } from "@/features/auth/auth.types";
import { sessionRejected, sessionResolved } from "@/features/auth/auth-slice";
import { useAppDispatch } from "@/lib/redux/hooks";
import { parseApolloError } from "@/lib/graphql-errors";

export function AuthSessionSync({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { data, loading, error } = useQuery<MeQueryData>(ME_QUERY, {
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: false,
  });

  useEffect(() => {
    if (loading) return;
    if (error) {
      dispatch(sessionRejected(parseApolloError(error, "Unable to verify session status.")));
      return;
    }
    dispatch(sessionResolved(data?.me ?? null));
  }, [data, dispatch, error, loading]);

  return children;
}
