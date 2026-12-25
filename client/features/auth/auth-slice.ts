import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthUser } from "@/features/auth/auth.types";
import type { ParsedGraphQLError } from "@/lib/graphql-errors";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: ParsedGraphQLError | null;
}

const initialState: AuthState = { user: null, loading: true, error: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionLoading(state) {
      state.loading = true;
      state.error = null;
    },
    sessionResolved(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },
    sessionRejected(state, action: PayloadAction<ParsedGraphQLError>) {
      state.user = null;
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { sessionLoading, sessionResolved, sessionRejected } = authSlice.actions;
export default authSlice.reducer;
