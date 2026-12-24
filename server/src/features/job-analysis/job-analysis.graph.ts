import { AIMessage, SystemMessage } from "@langchain/core/messages";
import {END,MessagesAnnotation,START,StateGraph,} from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { chatModel } from "../rag-integration/generations/chat-model.service.js";
import { analyzeJobDescriptionTool } from "./job-analysis.tool.js";

const modelWithJobAnalysisTool = chatModel.bindTools([
  analyzeJobDescriptionTool,
]);

const callAgent = async (state: typeof MessagesAnnotation.State) => {
  const response = await modelWithJobAnalysisTool.invoke([
    new SystemMessage(
      [
        "You are SkillPilot AI, a career development assistant.",
        "When the user asks to analyze a job description and provides its text, call the analyze_job_description tool.",
        "Do not extract or invent job requirements yourself.",
        "After the tool returns, summarize its findings clearly and preserve the evidence quotes.",
      ].join(" "),
    ),
    ...state.messages,
  ]);

  return { messages: [response] };
};

const toolNode = new ToolNode([analyzeJobDescriptionTool]);

const routeAfterAgent = (state: typeof MessagesAnnotation.State) => {
  const lastMessage = state.messages.at(-1);

  if (AIMessage.isInstance(lastMessage) && (lastMessage.tool_calls?.length ?? 0) > 0) {
    return "tools";
  }

  return END;
};

export const jobAnalysisGraph = new StateGraph(MessagesAnnotation)
  .addNode("agent", callAgent)
  .addNode("tools", toolNode)
  .addEdge(START, "agent")
  .addConditionalEdges("agent", routeAfterAgent, ["tools", END])
  .addEdge("tools", "agent")
  .compile();
