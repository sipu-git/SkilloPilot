import { GraphQLError } from "graphql/error";
import { GraphQLContext } from "../../../../core/graphql/schema.js";
import { completeResumeUpload, createResumeUpload } from "../../../job-analysis/resume-upload.service.js";
import { requireUserId } from "../../agent.util.js";
import { jobResumeMatchGraph } from "../../job-resume.comparison.graph.js";
import z from "zod/v3";
import { careerAssistantGraph } from "../../assistant.graph.js";

export const mutationResolver = {
    Mutation: {

        // resume comparision resolver

        createResumeUpload: async (_parent: unknown, args: { input: { originalName: string; fileSizeBytes: number } }, context: GraphQLContext) => {
            return createResumeUpload(requireUserId(context), args.input);
        },
        completeResumeUpload: async (_parent: unknown, args: { resumeId: string }, context: GraphQLContext) => {
            return completeResumeUpload(requireUserId(context), args.resumeId);
        },
        compareResumeToJob: async (
            _parent: unknown,
            args: { conversationId: string; resumeId: string; jobDescription: string; regenerate?: boolean },
            context: GraphQLContext,
        ) => {
            const userId = requireUserId(context);
            const conversation = await context.prisma.careerConversation.findFirst({
                where: { id: args.conversationId, userId },
                select: { id: true },
            });
            const ownedResume = await context.prisma.resume.findFirst({
                where: {
                    id: args.resumeId,
                    userId,
                    status: "READY",
                },
                select: { id: true },
            });

            if (!conversation) {
                throw new GraphQLError("Conversation was not found for this user.", {
                    extensions: { code: "NOT_FOUND" },
                });
            }

            if (!ownedResume) {
                throw new GraphQLError("A ready resume was not found for this user.", {
                    extensions: { code: "NOT_FOUND" },
                });
            }

            const recentMessages = args.regenerate
                ? await context.prisma.careerConversationMessage.findMany({
                    where: { conversationId: conversation.id },
                    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                    take: 2,
                    select: { id: true, role: true, content: true },
                })
                : [];
            const previousComparison = recentMessages[0]?.role === "ASSISTANT" &&
                recentMessages[1]?.role === "USER" &&
                recentMessages[1]?.content === "Analyze my resume against the attached job description."
                ? recentMessages[0]
                : null;

            const graphStart = performance.now();
            const result = await jobResumeMatchGraph.invoke({
                resumeId: args.resumeId,
                userId,
                jobDescription: args.jobDescription,
            }, { signal: context.signal });
            console.info("ai_latency", {
                stage: "job_resume_match_graph_total",
                durationMs: Math.round(performance.now() - graphStart),
            });

            const comparisonText = result.comparison.map((item) => {
                const evidence = item.resumeEvidence.map((entry) =>
                    `Resume evidence (chunk ${entry.chunkIndex}, page ${entry.pageNumber ?? "unknown"}): ${entry.quote}`,
                ).join("\n");
                return `${item.requirement}: ${item.status.replaceAll("_", " ")}\nJob evidence: ${item.jobEvidence}${evidence ? `\n${evidence}` : ""}`;
            }).join("\n\n");

            const responseContent = comparisonText || "The comparison did not return any requirements.";
            await context.prisma.$transaction([
                ...(previousComparison ? [] : [context.prisma.careerConversationMessage.create({
                    data: {
                        conversationId: conversation.id,
                        role: "USER",
                        content: "Analyze my resume against the attached job description.",
                    },
                })]),
                previousComparison
                    ? context.prisma.careerConversationMessage.update({
                        where: { id: previousComparison.id },
                        data: { content: responseContent },
                    })
                    : context.prisma.careerConversationMessage.create({
                        data: { conversationId: conversation.id, role: "ASSISTANT", content: responseContent },
                    }),
                context.prisma.careerConversation.update({
                    where: { id: conversation.id },
                    data: {
                        resumeId: ownedResume.id,
                        jobDescription: args.jobDescription,
                        updatedAt: new Date(),
                    },
                }),
            ]);

            return { comparison: result.comparison };
        },

        // career conversation mutation resolver
        
        createCareerConversation: async (_parent: unknown, args: {
              input: {
                resumeId?: string | null;
                jobDescription?: string | null;
                title?: string | null;
              };
            },
              context: GraphQLContext,
            ) => {
              const userId = requireUserId(context);
        
              const parsed = z.object({
                resumeId: z.string().uuid().nullable().optional(),
                jobDescription: z.string().trim().max(30_000).nullable().optional(),
                title: z.string().trim().min(1).max(160).nullable().optional(),
              }).safeParse(args.input);
        
              if (!parsed.success) {
                throw new GraphQLError("Invalid conversation details.", {
                  extensions: { code: "BAD_USER_INPUT" },
                });
              }
        
              const resumeId = parsed.data.resumeId ?? null;
        
              if (resumeId) {
                const resume = await context.prisma.resume.findFirst({
                  where: {
                    id: resumeId,
                    userId,
                    status: "READY",
                  },
                  select: { id: true },
                });
        
                if (!resume) {
                  throw new GraphQLError("Resume was not found for this user.", {
                    extensions: { code: "BAD_USER_INPUT" },
                  });
                }
              }
        
              const jobDescription = parsed.data.jobDescription?.trim() || null;
        
              const conversation = await context.prisma.careerConversation.create({
                data: {
                  userId,
                  resumeId,
                  jobDescription,
                  title: parsed.data.title?.trim() || (jobDescription ? "Job preparation" : "Career chat"),
                },
                select: {
                  id: true,
                  title: true,
                  resumeId: true,
                  resume: { select: { originalName: true, fileSizeBytes: true } },
                  createdAt: true,
                  updatedAt: true,
                },
              });
        
              return {
                ...conversation,
                resumeOriginalName: conversation.resume?.originalName ?? null,
                resumeFileSizeBytes: conversation.resume?.fileSizeBytes ?? null,
                resume: undefined,
                createdAt: conversation.createdAt.toISOString(),
                updatedAt: conversation.updatedAt.toISOString(),
              };
            },
        
            sendCareerMessage: async (_parent: unknown, args: { input: { conversationId: string; question: string; regenerate?: boolean } },
              context: GraphQLContext,
            ) => {
              const userId = requireUserId(context);
        
              const parsed = z.object({
                conversationId: z.string().uuid(),
                question: z.string().trim().min(1).max(4_000),
                regenerate: z.boolean().optional(),
              }).safeParse(args.input);
        
              if (!parsed.success) {
                throw new GraphQLError("Enter a valid question.", {
                  extensions: { code: "BAD_USER_INPUT" },
                });
              }
        
              const conversation = await context.prisma.careerConversation.findFirst({
                where: {
                  id: parsed.data.conversationId,
                  userId,
                },
                select: {
                  id: true,
                  resumeId: true,
                  jobDescription: true,
                },
              });
        
              if (!conversation) {
                throw new GraphQLError("Conversation was not found.", {
                  extensions: { code: "NOT_FOUND" },
                });
              }
        
              const previousMessages = await context.prisma.careerConversationMessage.findMany({
                where: { conversationId: conversation.id },
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                take: 8,
                select: {
                  role: true,
                  content: true,
                  id: true,
                },
              });

              const replacingAssistant = parsed.data.regenerate &&
                previousMessages[0]?.role === "ASSISTANT" &&
                previousMessages[1]?.role === "USER" &&
                previousMessages[1]?.content === parsed.data.question
                ? previousMessages[0]
                : null;
        
              const result = await careerAssistantGraph.invoke({
                userId,
                resumeId: conversation.resumeId,
                jobDescription: conversation.jobDescription,
                question: parsed.data.question,
                conversationHistory: previousMessages
                  .slice(replacingAssistant ? 2 : 0)
                  .reverse()
                  .map(({ role, content }) => ({ role, content })),
              }, { signal: context.signal });
        
              const title = parsed.data.question.length > 160 ? `${parsed.data.question.slice(0, 157)}...`
                : parsed.data.question;
        
              await context.prisma.$transaction([
                ...(replacingAssistant ? [] : [context.prisma.careerConversationMessage.create({
                  data: {
                    conversationId: conversation.id,
                    role: "USER",
                    content: parsed.data.question,
                  },
                })]),
                replacingAssistant
                  ? context.prisma.careerConversationMessage.update({
                      where: { id: replacingAssistant.id },
                      data: { content: result.answer },
                    })
                  : context.prisma.careerConversationMessage.create({
                      data: { conversationId: conversation.id, role: "ASSISTANT", content: result.answer },
                    }),
                context.prisma.careerConversation.update({
                  where: { id: conversation.id },
                  data: {
                    ...(previousMessages.length === 0 ? { title } : {}),
                    updatedAt: new Date(),
                  },
                }),
              ]);
        
              return {
                conversationId: conversation.id,
                answer: result.answer,
                sources: result.sources,
              };
            },
            deleteCareerConversation: async (
              _parent: unknown,
              args: { id: string },
              context: GraphQLContext,
            ) => {
              const userId = requireUserId(context);
              const result = await context.prisma.careerConversation.deleteMany({
                where: { id: args.id, userId },
              });
              return result.count === 1;
            },
    },
}
