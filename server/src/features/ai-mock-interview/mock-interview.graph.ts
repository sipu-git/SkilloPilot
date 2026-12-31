
import { END, START, StateGraph } from "@langchain/langgraph";
import { InterviewState } from "./mock-interview.states.js";
import { MockInterviewNodes } from "./mock-interview.nodes.js";


export const mockInterviewPlanGraph = new StateGraph(InterviewState)
    .addNode("load_interview_context", MockInterviewNodes.loadInterviewContextNode)
    .addNode("analyze_job_description", MockInterviewNodes.analyzeInterviewJobNode)
    .addNode("generate_interview_plan", MockInterviewNodes.generateInterviewPlanNode)
    .addEdge(START, "load_interview_context")
    .addEdge("load_interview_context", "analyze_job_description")
    .addEdge("analyze_job_description", "generate_interview_plan")
    .addEdge("generate_interview_plan", END)
    .compile();

export const mockInterviewTextAnswerGraph = new StateGraph(InterviewState)
    .addNode("load_interview_context", MockInterviewNodes.loadInterviewContextNode)
    .addNode("analyze_job_description", MockInterviewNodes.analyzeInterviewJobNode)
    .addNode("evaluate_answer", MockInterviewNodes.evaluateInterviewAnswerNode)
    .addEdge(START, "load_interview_context")
    .addEdge("load_interview_context", "analyze_job_description")
    .addEdge("analyze_job_description", "evaluate_answer")
    .addEdge("evaluate_answer", END)
    .compile();

export const mockInterviewVoiceAnswerGraph = new StateGraph(InterviewState)
    .addNode("load_interview_context", MockInterviewNodes.loadInterviewContextNode)
    .addNode("analyze_job_description", MockInterviewNodes.analyzeInterviewJobNode)
    .addNode("evaluate_answer", MockInterviewNodes.evaluateInterviewAnswerNode)
    .addNode("evaluate_communication", MockInterviewNodes.evaluateInterviewCommunicationNode)
    .addEdge(START, "load_interview_context")
    .addEdge("load_interview_context", "analyze_job_description")
    .addEdge("analyze_job_description", "evaluate_answer")
    .addEdge("evaluate_answer", "evaluate_communication")
    .addEdge("evaluate_communication", END)
    .compile();