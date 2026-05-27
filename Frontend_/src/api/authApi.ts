import { fetchJson } from "./http";
import type { LoginData, LoginResponse, RegisterData } from "../types/auth";

export const login = (data: LoginData) =>
  fetchJson<LoginResponse>("/auth/login", {} as LoginResponse, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

export const register = (data: RegisterData) =>
  fetchJson<LoginResponse>("/auth/register", {} as LoginResponse, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
