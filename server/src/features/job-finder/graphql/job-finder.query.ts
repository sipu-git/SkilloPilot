export const JobFinderTypesDef = `#graphql
  type JobListing {
    id: ID!
    title: String!
    company: String
    location: String
    descriptionSnippet: String
    postedAt: String
    applyUrl: String!
    salaryMin: Float
    salaryMax: Float
    contractType: String
    contractTime: String
    source: String!
  }

  type JobSearchResult {
    count: Int!
    results: [JobListing!]!
  }

  input SearchJobsInput {
    what: String!
    where: String
    page: Int
    resultsPerPage: Int
  }

  extend type Query {
    searchJobs(input: SearchJobsInput!): JobSearchResult!
  }
`;