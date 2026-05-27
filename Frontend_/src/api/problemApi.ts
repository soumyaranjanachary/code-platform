import { fetchJson, sendRequest } from "./http";
import type { Problem, ProblemPayload } from "../types/problem";

export const getProblems = () => fetchJson<Problem[]>("/problems", []);

export const getProblemById = (id: string | number) =>
  fetchJson<Problem>(`/problems/${id}`, {} as Problem);

export const createProblem = (data: ProblemPayload) =>
  fetchJson<Problem>("/problems", {} as Problem, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

export const updateProblem = (id: number, data: ProblemPayload) =>
  fetchJson<Problem>(`/problems/${id}`, {} as Problem, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

export const deleteProblem = async (id: number) => {
  await sendRequest(`/problems/${id}`, {
    method: "DELETE",
  });
};
