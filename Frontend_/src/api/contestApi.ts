import { fetchJson } from "./http";
import type { Contest, ContestPayload, ContestSummary } from "../types";

export const createContest = (data: ContestPayload) =>
  fetchJson<Contest>("/contests/admin", {} as Contest, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

export const getContests = () => fetchJson<ContestSummary[]>("/contests", []);

export const getUpcomingContests = () =>
  fetchJson<ContestSummary[]>("/contests/upcoming", []);

export const getLiveContests = () => fetchJson<ContestSummary[]>("/contests/live", []);

export const getContestById = (id: string | number) =>
  fetchJson<Contest>(`/contests/${id}`, {} as Contest);
