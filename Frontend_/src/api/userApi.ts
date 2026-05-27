import { fetchJson } from "./http";
import type { UserStats } from "../types/user";

export const getUserStats = (userId: number) =>
  fetchJson<UserStats>(`/submission/user/${userId}`, {} as UserStats);
