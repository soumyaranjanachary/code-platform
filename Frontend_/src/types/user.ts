import type { SubmissionHistoryItem } from "./submission";

export type UserStats = {
  username: string;
  totalSubmissions: number;
  solved: number;
  easy: number;
  medium: number;
  hard: number;
  recent: SubmissionHistoryItem[];
};
