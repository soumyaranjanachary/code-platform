import { BASE_URL, fetchJson, readJson } from "./http";
import type {
  LeaderboardEntry,
  SolutionAnalysis,
  SubmissionHistoryItem,
  SubmissionResponse,
} from "../types";
import { getAuthToken, getCurrentUserId } from "../session";

export const submitCode = async (
  id: number,
  code: string,
  language: string,
) => {
  const userId = getCurrentUserId();

  if (userId === null) {
    throw new Error("User not logged in");
  }

  return fetchJson<SubmissionResponse>(
    `/submission/${id}`,
    {} as SubmissionResponse,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code,
        language,
        userId,
      }),
    },
  );
};

export const analyzeSolution = async (
  problemId: number,
  code: string,
  language: string,
) => {
  const token = getAuthToken();

  const response = await fetch(`${BASE_URL}/submission/${problemId}/analysis`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      code,
      language,
    }),
  });

  const data = await readJson(response, {} as SolutionAnalysis);

  if (!response.ok) {
    if (response.status === 503) {
      throw new Error("AI analysis is temporarily unavailable. Please try again in a moment.");
    }

    if (response.status >= 500) {
      throw new Error("AI analysis failed right now. Please try again shortly.");
    }

    throw new Error(`Error ${response.status}`);
  }

  return data;
};

export const getSubmissionHistory = (
  problemId: number,
  userId: number,
) =>
  fetchJson<SubmissionHistoryItem[]>(
    `/submission/history/${problemId}/${userId}`,
    [],
  );

export const submitContestCode = async (
  contestId: number,
  problemId: number,
  code: string,
  language: string,
) => {
  const userId = getCurrentUserId();

  if (userId === null) {
    throw new Error("User not logged in");
  }

  return fetchJson<SubmissionResponse>(
    `/contests/${contestId}/problems/${problemId}/submit`,
    {} as SubmissionResponse,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code,
        language,
        userId,
      }),
    },
  );
};

export const getContestSubmissionHistory = (
  contestId: number,
  problemId: number,
  userId: number,
) =>
  fetchJson<SubmissionHistoryItem[]>(
    `/contests/${contestId}/history/${problemId}/${userId}`,
    [],
  );

export const getContestLeaderboard = (contestId: number) =>
  fetchJson<LeaderboardEntry[]>(`/contests/${contestId}/leaderboard`, []);
