import { getAuthToken } from "../session";

const BASE_URL = "http://localhost:8080/api";

export async function readJson<T>(response: Response, fallback: T): Promise<T> {
  return response.json().catch(() => fallback);
}

export async function fetchJson<T>(
  path: string,
  fallback: T,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, withAuth(path, init));
  const data = await readJson(response, fallback);

  if (!response.ok) {
    throw new Error(`Error ${response.status}`);
  }

  return data;
}

export async function sendRequest(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(`${BASE_URL}${path}`, withAuth(path, init));

  if (!response.ok) {
    throw new Error(`Error ${response.status}`);
  }

  return response;
}

function withAuth(path: string, init?: RequestInit): RequestInit | undefined {
  if (path.startsWith("/auth/")) {
    return init;
  }

  const token = getAuthToken();
  if (!token) {
    return init;
  }

  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${token}`);

  return {
    ...init,
    headers,
  };
}

export { BASE_URL };
