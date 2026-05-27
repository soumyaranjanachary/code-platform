import { fetchJson } from "./http";
import type { RunCodeResponse } from "../types/execution";

export const runCode = (code: string, input: string, language: string) =>
  fetchJson<RunCodeResponse>("/code/run", {} as RunCodeResponse, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code, input, language }),
  });
