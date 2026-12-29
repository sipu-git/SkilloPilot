import { GraphQLError } from "graphql/error";

export function localDateForTimezone(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const getPart = (type: string) =>
      parts.find((part) => part.type === type)?.value;

    const year = getPart("year");
    const month = getPart("month");
    const day = getPart("day");

    if (!year || !month || !day) throw new Error("Date parts unavailable.");

    return `${year}-${month}-${day}`;
  } catch {
    throw new GraphQLError("Provide a valid IANA timezone, such as Asia/Kolkata.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
}

export function dbDate(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00.000Z`);
}

export function toPublicSession(session: {
  id: string;
  localDate: Date;
  status: string;
  topics: string[];
  score: number | null;
  completedAt: Date | null;
  questions: Array<{
    id: string;
    position: number;
    topic: string;
    difficulty: string;
    prompt: string;
    options: string[];
  }>;
}) {
  return {
    id: session.id,
    localDate: session.localDate.toISOString().slice(0, 10),
    status: session.status,
    topics: session.topics,
    score: session.score,
    completedAt: session.completedAt?.toISOString() ?? null,

    // Never send correct answers or explanations before the user submits.
    questions: session.questions.map((question) => ({
      id: question.id,
      position: question.position,
      topic: question.topic,
      difficulty: question.difficulty,
      prompt: question.prompt,
      options: question.options,
    })),
  };
}
