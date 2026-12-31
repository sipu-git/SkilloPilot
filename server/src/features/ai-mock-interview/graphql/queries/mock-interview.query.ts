import { MockInterviewSharedTypesDef } from "./mock-interview.shared.query.js";
import { MockInterviewTextTypesDef } from "./mock-interview.text.query.js";
import { MockInterviewVoiceTypesDef } from "./mock-interview.voice.query.js";

export const MockInterviewTypesDef = [
  MockInterviewSharedTypesDef,
  MockInterviewTextTypesDef,
  MockInterviewVoiceTypesDef,
].join("\n");
