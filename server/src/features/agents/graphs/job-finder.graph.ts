import { END, START, StateGraph } from "@langchain/langgraph";
import { JobFinderState } from "../states/job-finder.states.js";
import { loadResumeNode, rankJobsNode, searchJobsNode } from "../nodes/job-finder.nodes.js";

export const jobFinderGraph = new StateGraph(JobFinderState)
  .addNode("load_resume_text", loadResumeNode)
  .addNode("search_adzuna_listings", searchJobsNode)
  .addNode("rank_listings_against_resume", rankJobsNode)
  .addEdge(START, "load_resume_text")
  .addEdge("load_resume_text", "search_adzuna_listings")
  .addEdge("search_adzuna_listings", "rank_listings_against_resume")
  .addEdge("rank_listings_against_resume", END)
  .compile();