export type ContestStatus = "Upcoming" | "Live" | "Ended";

export type ContestProblemSummary = {
  id: number;
  title: string;
};

export type ContestSummary = {
  id: number;
  title: string;
  description: string;
  startTime: string;
  durationMinutes: number;
  endTime: string;
  status: ContestStatus;
  problemCount: number;
};

export type Contest = {
  id: number;
  title: string;
  description: string;
  startTime: string;
  durationMinutes: number;
  endTime: string;
  status: ContestStatus;
  problemIds: number[];
  problems: ContestProblemSummary[];
};

export type ContestPayload = {
  title: string;
  description: string;
  startTime: string;
  durationMinutes: number;
  problemIds: number[];
};

export type LeaderboardEntry = {
  rank: number;
  userId: number;
  username: string;
  solved: number;
  penalty: number;
};
