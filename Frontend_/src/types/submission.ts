export type SolutionAnalysis = {
  timeComplexity: string;
  spaceComplexity: string;
  algorithm: string;
  improvements: string;
};

export type SubmissionResponse = {
  status: string;
  input?: string;
  expected?: string;
  got?: string;
  passed?: number;
  total?: number;
};

export type SubmissionHistoryItem = {
  id: number;
  code: string;
  language: string;
  status: string;
  createdAt: string;
  problem?: {
    id?: number;
    title?: string;
  };
};
