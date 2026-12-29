import { z } from "zod";
import { chatModel } from "../rag-integration/generations/chat-model.service.js";
import { dailyPracticeOutputSchema } from "./career-pratice.schema.js";
import { DailyPracticeState } from "./career-pratice.state.js";
import { readCareerProfileContext } from "../agents/career-context.service.js";
import { prisma } from "../../core/db/prisma.js";

const structuredPracticeModel = chatModel.withStructuredOutput(dailyPracticeOutputSchema);

function toDatabaseDate(dateKey: string): Date {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        throw new Error("Daily practice date must use YYYY-MM-DD format.");
    }

    const date = new Date(`${dateKey}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateKey) {
        throw new Error("Daily practice date is invalid.");
    }

    return date;
}

function normalize(value: string): string {
    return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export async function readPracticeProfileNode(state: typeof DailyPracticeState.State) {
    const careerProfile = await readCareerProfileContext(prisma, state.userId);

    if (!careerProfile) {
        throw new Error("Create your career profile before starting daily practice.");
    }

    return { careerProfile };
}

export async function choosePracticeTopicsNode(state: typeof DailyPracticeState.State) {
    const profile = state.careerProfile;

    if (!profile) {
        throw new Error("Career profile was not loaded.");
    }

    const localDate = toDatabaseDate(state.localDate);

    const previousSessions = await prisma.careerPracticeSession.findMany({
        where: {
            userId: state.userId,
            status: "READY",
            localDate: { lt: localDate },
        },
        orderBy: { localDate: "desc" },
        take: 7,
        select: { topics: true },
    });

    const recentTopics = previousSessions.flatMap((session) => session.topics);
    const recentTopicSet = new Set(recentTopics.map(normalize));

    const candidates = [
        ...profile.skills,
        profile.targetRole,
        profile.currentTitle,
        profile.industry,
    ].filter((topic): topic is string => Boolean(topic?.trim()))
        .map((topic) => topic.trim())
        .filter((topic, index, values) =>
            values.findIndex((candidate) => normalize(candidate) === normalize(topic)) === index,
        );

    if (candidates.length === 0) {
        throw new Error(
            "Add a target role or skills to your career profile before starting practice.",
        );
    }

    const freshTopics = candidates.filter(
        (topic) => !recentTopicSet.has(normalize(topic)),
    );

    const topics = [...new Set([...freshTopics, ...candidates])].slice(0, 5);

    return {
        recentTopics,
        topics,
    };
}

export async function generatePracticeQuestionsNode(state: typeof DailyPracticeState.State) {
    if (!state.careerProfile || state.topics.length === 0) {
        throw new Error("Profile topics are missing.");
    }

    const result = await structuredPracticeModel.invoke([
        [
            "system",
            [
                "Generate exactly five useful multiple-choice questions for daily career learning.",
                "Base the topics and role level on the supplied career profile.",
                "Each question must have exactly four distinct options and exactly one correct option.",
                "The correctOptionIndex is zero-based, so it must be between 0 and 3.",
                "Make distractors plausible but clearly incorrect.",
                "Write explanations that teach why the correct option is right.",
                "Do not ask questions about the user's personal employment history.",
                "Do not invent facts about the user.",
                "Use only the supplied topics; do not add unrelated topics.",
            ].join(" "),
        ], ["human", JSON.stringify({
            profile: {
                targetRole: state.careerProfile.targetRole,
                currentTitle: state.careerProfile.currentTitle,
                experienceYears: state.careerProfile.experienceYears,
                skills: state.careerProfile.skills,
            },
            topicsForToday: state.topics,
            topicsPracticedRecently: state.recentTopics,
            questionCount: 5,
        }),
        ],
    ]);

    return { questions: result.questions };
}

export async function validatePracticeQuestionsNode(state: typeof DailyPracticeState.State) {
    const parsed = dailyPracticeOutputSchema.safeParse({
        questions: state.questions,
    });

    if (!parsed.success) {
        throw new Error("Generated practice questions failed validation.");
    }

    const promptKeys = parsed.data.questions.map((question) =>
        normalize(question.prompt),
    );

    if (new Set(promptKeys).size !== promptKeys.length) {
        throw new Error("The generated session contains duplicate questions.");
    }

    const allowedTopics = new Set(state.topics.map(normalize));
    const hasUnknownTopic = parsed.data.questions.some(
        (question) => !allowedTopics.has(normalize(question.topic)),
    );

    if (hasUnknownTopic) {
        throw new Error("A generated question used a topic outside today's focus.");
    }

    return { questions: parsed.data.questions };
}

export async function savePracticeSessionNode(state: typeof DailyPracticeState.State) {
    if (state.questions.length !== 5) {
        throw new Error("A daily session must contain exactly five questions.");
    }

    const savedSession = await prisma.$transaction(async (tx) => {
        const session = await tx.careerPracticeSession.findFirst({
            where: {
                id: state.sessionId,
                userId: state.userId,
            },
            select: { id: true, status: true },
        });

        if (!session) {
            throw new Error("Practice session was not found for this user.");
        }

        // Another request may have completed this session while this graph ran.
        if (session.status === "READY") {
            return session;
        }

        await tx.careerPracticeQuestion.deleteMany({
            where: { sessionId: session.id },
        });

        return tx.careerPracticeSession.update({
            where: { id: session.id },
            data: {
                status: "READY",
                topics: state.topics,
                questions: {
                    create: state.questions.map((question, index) => ({
                        position: index + 1,
                        topic: question.topic,
                        difficulty: question.difficulty,
                        prompt: question.prompt,
                        options: question.options,
                        correctOptionIndex: question.correctOptionIndex,
                        explanation: question.explanation,
                    })),
                },
            },
            select: { id: true, status: true },
        });
    });

    return { sessionId: savedSession.id };
}
