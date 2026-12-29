import { END, START, StateGraph } from "@langchain/langgraph";
import { DailyPracticeState } from "../../career-pratice-mcqs/career-pratice.state.js";
import { choosePracticeTopicsNode, generatePracticeQuestionsNode, readPracticeProfileNode, savePracticeSessionNode, validatePracticeQuestionsNode } from "../../career-pratice-mcqs/career-pratice.nodes.js";

export const careerPraticeGraph = new StateGraph(DailyPracticeState)
    .addNode("read_profile", readPracticeProfileNode).addNode("choose_topics", choosePracticeTopicsNode)
    .addNode("generate-questions", generatePracticeQuestionsNode).addNode("validate-questions", validatePracticeQuestionsNode)
    .addNode("save_session", savePracticeSessionNode)
    .addEdge(START, "read_profile").addEdge("read_profile", "choose_topics")
    .addEdge("choose_topics", "generate-questions").addEdge("generate-questions", "validate-questions")
    .addEdge("validate-questions", "save_session").addEdge("save_session", END).compile()