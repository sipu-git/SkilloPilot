# SkillPilot AI — Client Frontend

Production Next.js App Router frontend located in `client/`, connected directly to the existing SkillPilot Apollo Server GraphQL API (`server/`).

## Prerequisites

- Node.js 20+ (v22 verified)
- Running SkillPilot Apollo Server at `http://localhost:4000/graphql`
- Backend CORS configured to allow this frontend origin (e.g. `WEB_ORIGIN=http://localhost:3000`) with `credentials: true`

## Environment setup

Create `client/.env.local` based on `client/.env.example`:

```env
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql
```

## Development

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
cd client
npx tsc --noEmit
npm run build
npm run start
```

## GraphQL operations used (verified against backend schema)

- **Auth (`features/auth/auth.graphql.ts`)**
  - `Query.me`
  - `Mutation.signUp(input: SignUpInput!)`
  - `Mutation.signIn(input: SignInInput!)`
- **AI Agents (`features/agents/agents.graphql.ts`)**
  - `Query.askResumeQuestion(resumeId: ID, question: String!)` (general chat when omitted)
  - `Query.compareResumeToJob(resumeId: ID!, jobDescription: String!)`
  - `Mutation.createResumeUpload(input: CreateResumeUploadInput!)`
  - `Mutation.completeResumeUpload(resumeId: ID!)`

Authentication uses the server's HTTP-only `skillpilot_session` cookie via `credentials: "include"`. No JWT is read or stored in browser JavaScript or `localStorage`.

## Route status

| Route | Status | Notes |
| --- | --- | --- |
| `/login` | Live GraphQL | Calls `signIn`, refetches `me` |
| `/signup` | Live GraphQL | Calls `signUp` (fullName, mobileNumber 10–15, email, password >= 12), refetches `me` |
| `/dashboard` | Live GraphQL (protected) | Restores session via `me`, shows API status and live tool links |
| `/assistant` | Live GraphQL (protected) | General questions call `askResumeQuestion` without a resume ID; uploaded resumes enable grounded answers and job comparison |
| `/job-match` | Live GraphQL (protected) | Calls `compareResumeToJob` with user-supplied `resumeId` and pasted job description |
| `/settings` | Live GraphQL | Shows `me` fields and notes that no `signOut` GraphQL mutation exists |
| `/resumes` | Redirects to dashboard | Resume upload is available from the assistant composer |
| `/roadmap` | API unavailable | No career profile or roadmap persistence operations exposed |
| `/progress` | API unavailable | No progress tracking operations exposed |
| `/interview` | API unavailable | No interview preparation operations exposed |

## Client feature layout

- **Redux Toolkit (`lib/redux/`)** owns the shared store and typed React Redux hooks. Feature slices live alongside their owning features; there are no app-owned React context stores.
- **Chat (`features/chat/`)** owns conversation state and assistant UI. `components/resume-assistant.tsx` coordinates the feature; `chat-composer.tsx`, `chat-empty-state.tsx`, and `chat-message-list.tsx` own their respective UI sections.
- **Agents (`features/agents/`)** owns resume upload, Q&A, and job comparison GraphQL documents and result types.
- **Auth (`features/auth/`)** owns Redux session state, auth types, session synchronization, and GraphQL documents.
- **UI (`features/ui/`)** owns theme and sidebar state. Shared UI under `components/` renders it; route files under `app/` compose features.
