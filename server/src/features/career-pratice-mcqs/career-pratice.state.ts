import { Annotation } from "@langchain/langgraph";
import { GeneratedPracticeQuestion } from "./career-pratice.schema.js";
import { CareerProfileContext } from "../agents/career-context.service.js";

export const DailyPracticeState = Annotation.Root({
    userId: Annotation<string>,
    sessionId: Annotation<string>,
    localDate: Annotation<string>,

    careerProfile: Annotation<CareerProfileContext | null>({
        value: (_current, update) => update,
        default: () => null,
    }),

    recentTopics: Annotation<string[]>({
        value: (_current, update) => update,
        default: () => [],
    }),

    topics: Annotation<string[]>({
        value: (_current, update) => update,
        default: () => [],
    }),

    questions: Annotation<GeneratedPracticeQuestion[]>({
        value: (_current, update) => update,
        default: () => [],
    }),
});